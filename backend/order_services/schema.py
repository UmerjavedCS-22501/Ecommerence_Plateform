from pydantic import BaseModel
from typing import List
from datetime import datetime

# pydantic model for order items

class orderitemResponce(BaseModel):
    product_id:int
    quantity:int
    price:float

    class Config:
        from_attributes=True

 # pydantic model for order
    
class orderResponce(BaseModel):
    id:int
    status:str
    total_price:float
    created_at:datetime
    items:List[orderitemResponce]

    class Config:
        orm_mode=True

    
