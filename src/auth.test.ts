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
test.each([
  ['simple address', 'test@gmail.com'],
  ['multi-label domain', 'user@mail.example.co.in'],
])('should return 201 when email is %s', async (label, goodEmail) => {
  const res = await request(createApp()).post('/api/auth/register').send({
    "name":"tester",
    "email":goodEmail,
    "password":"abcd1234!@#$"        
    });
    expect(res.status).toBe(201);
});
test.each([
    ['empty string', ''],
    ['null', null],
    ['a number', 12345],
    ['undefined', undefined],
    ['whitespace only', '   '],
    ['only @', '@'],
    ['missing domain', 'something@'],
    ['missing username', '@something'],
    ['missing @', 'something.something'],
    ['missing dot in domain', 'something@something'],
    ['consecutive dots in domain', 'a@b..com'],
])
('should return 400 when email is %s', async(_label, badEmail)=>{
    const res = await request(createApp()).post('/api/auth/register').send({
    "name":"tester",
    "email":badEmail,
    "password":"abcd1234!@#$"        
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("invalid email");
})