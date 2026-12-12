import express from "express";

export function createApp(){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        const data = req.body || {}
        if( typeof(data.email) !== 'string' || data.email.trim() === ''){
            return res.status(400).json({error:"invalid email"})
        }
        res.status(201).send()
    })
    return app
}