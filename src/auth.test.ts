import  request  from "supertest";
import { createApp } from "./app.js";

test('should register a user with valid details and return 201',async()=>{
    const res = await request(createApp()).post('/api/auth/register').send({
    "name":"tester",
    "email":"test@gmail.com",
    "password":"abcd1234!@#$"
    });
    expect(res.status).toBe(201);
})
test('should return error when email is missing', async()=>{
    const res = await request(createApp()).post('/api/auth/register').send({
    "name":"tester",
    "password":"abcd1234!@#$"        
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("missing email data");
})