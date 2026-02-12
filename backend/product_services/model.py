from sqlalchemy import Column,String,Integer,ForeignKey,Float
from database import Base

    
class Product(Base):
    __tablename__="products"
    id=Column(Integer,primary_key=True,index=True)
    name=Column(String,nullable=False)
    discription=Column(String)
    price=Column(Float,nullable=False)
    stock=Column(Integer,default=0)
    catagory=Column(String,nullable=False)

    image=Column(String,nullable=False)   ## it only take the path of image
    