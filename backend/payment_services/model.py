import stripe
from sqlalchemy import String,Integer,Float,ForeignKey,Column,DateTime
from database import Base
from datetime import datetime

class Payment(Base):
    __tablename__="payments"
    id=Column(Integer,primary_key=True,index=True)
    order_id=Column(Integer,ForeignKey("orders.id"))
    user_id=Column(Integer,ForeignKey("users.id"))
    amount=Column(Float,nullable=True)
    status=Column(String,default="pending")
    payment_intent_id=Column(String)
    created_at=Column(DateTime,default=datetime.utcnow)


