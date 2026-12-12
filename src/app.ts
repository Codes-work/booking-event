import express from "express";
import { isValidEmail } from "./validators.js";
export function createApp(){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        const data = req.body || {}
        if(!isValidEmail(data.email)){
            return res.status(400).json({error:"invalid email"})
        }
        res.status(201).send()
    })
    return app
}