import express from "express";
import { isValidEmail,isValidPassword } from "./validators.js";
import type { Db } from "./db.js";
export function createApp(db:Db){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        const data = req.body || {}
        if(!isValidEmail(data.email)){
            return res.status(400).json({error:"invalid email"})
        }
        if(!isValidPassword(data.password)){
            return res.status(400).json({error:"password should have minimum length of 6, capital and small letter, numbers and symbols"})
        }
        res.status(201).send()
    })
    return app
}