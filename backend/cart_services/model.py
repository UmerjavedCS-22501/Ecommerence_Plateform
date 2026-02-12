from sqlalchemy import Column,Integer,String,ForeignKey
from database import Base
from sqlalchemy.orm import relationship
from user_services.model import User
from product_services.model import Product

class CartItem(Base):
    __tablename__="cartitems"
    id=Column(Integer, primary_key=True,index=True)
    user_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    product_id=Column(Integer,ForeignKey("products.id"),nullable=False)
    quantity=Column(Integer,nullable=False)

    user=relationship("User")
    product=relationship("Product")

