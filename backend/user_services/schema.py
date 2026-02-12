from pydantic import BaseModel,EmailStr,Field

class UserCreate(BaseModel):
    username:str=Field(..., example="Enter your username")
    email:EmailStr=Field(...,example="Enter your email")
    password:str=Field(...,example= "enter the password ")

class UserResponse(BaseModel):
    id:int
    username:str
    email:EmailStr

    class Config:
        from_attributes=True

class UserLogin(BaseModel):
    username:str
    password:str

class Token(BaseModel):
    acess_token:str
    token_type:str



