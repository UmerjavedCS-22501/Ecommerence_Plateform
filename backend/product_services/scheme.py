from pydantic import BaseModel


class ProductCreate(BaseModel):
    name:str
    discription:str
    price:float
    stock:int
    catagory:str

class ProductResponce(BaseModel):
    id:int
    name:str
    discription:str
    price:float
    stock:int
    catagory:str
    image:str|None
    
    class Config:
        from_attributes=True

