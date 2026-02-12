from pydantic import BaseModel,Field
from product_services.scheme import ProductResponce


class CartItemCreate(BaseModel):
    product_id:int=Field(...,example="Enter the id of product that you want to add in cart")
    quantity:int=Field(...,example="Enter the number that show who much number of products you want to buy")

class CartItemResponce(BaseModel):
    id:int
    user_id:int
    product_id:int
    quantity:int

class CartItemResponce(BaseModel):
    id:int
    user_id:int
    product_id:int
    quantity:int
    product: ProductResponce | None = None

    class Config:
        from_attributes=True
        
