import express from "express";

export function createApp(){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        res.status(201).send()
    })
    return app
}