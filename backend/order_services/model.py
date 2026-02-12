from sqlalchemy import Column,String,Float,Integer,ForeignKey,DateTime
from datetime import datetime
from sqlalchemy.orm import relationship
from database import Base

class Order(Base):
    __tablename__="orders"
    id=Column(Integer,primary_key=True,index=True)
    user_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    status=Column(String,default="pending")
    total_price=Column(Float,nullable=False)
    created_at=Column(DateTime,default=datetime.utcnow)

    items=relationship("OrderItem",back_populates="order")


class OrderItem(Base):
    __tablename__="orderitems"
    id=Column(Integer,primary_key=True,index=True)
    order_id=Column(Integer,ForeignKey("orders.id"))
    product_id=Column(Integer,ForeignKey("products.id"))
    quantity=Column(Integer,nullable=False)
    price=Column(Float,nullable=False)

    order=relationship("Order",back_populates="items")





