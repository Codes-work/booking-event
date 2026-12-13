import express from "express";
import { isValidName,isValidEmail,isValidPassword } from "./validators.js";
import type { Db } from "./db.js";
import bcrypt from "bcryptjs";
export function createApp(db:Db){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        const data = req.body || {}
        if(!isValidName(data.name)){
            return res.status(400).json({error:"invalid name"})
        }
        if(!isValidEmail(data.email)){
            return res.status(400).json({error:"invalid email"})
        }
        if(!isValidPassword(data.password)){
            return res.status(400).json({error:"password should have minimum length of 6, capital and small letter, numbers and symbols"})
        }
        const name = data.name.trim()
        const hashed = bcrypt.hashSync(data.password,10)
        const email = data.email.trim()
        try{
            db.prepare(`INSERT INTO users (name,email,password_hash)
                    VALUES(?,?,?)`
            ).run(name,email,hashed);
            return res.status(201).json({message:"user registered successfully"})
        }catch(error:any){
            if(error.code === "SQLITE_CONSTRAINT_UNIQUE"){
                return res.status(409).json({error:"Email already registered"})
            }
            console.error(error);
            return res.status(500).json({error:"Something went wrong"})
        }
    })
    return app
}