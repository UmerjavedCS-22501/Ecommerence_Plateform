from fastapi import APIRouter,HTTPException,Depends,UploadFile,Form,File
from sqlalchemy.orm import session
from typing import List
from user_services.admin import required_role
from user_services.routes import get_current_user
from user_services.model import User
from product_services.model import Product
from product_services.scheme import ProductCreate,ProductResponce
from database import get_db
import shutil
import os

UPLOAD_DIR = "media/products"
os.makedirs(UPLOAD_DIR,exist_ok=True)


router=APIRouter(prefix="/products",tags=["Products"])

#route fro admin to  create product

@router.post("/Product",response_model=ProductResponce,dependencies=[Depends(required_role("admin"))])
def create_product(
    name:str=Form(...,),
    discription:str=Form(...,),
    price:float=Form(...,),
    stock:int=Form(...,),
    catagory:str=Form(...,),
    image:UploadFile=File(None),
    db:session=Depends(get_db)):

    existing_product=db.query(Product).filter(Product.name==name).first()
    if existing_product:
        raise HTTPException(status_code=400,detail="Product already exist")
    
    image_path=None
    if image:
        image_path=f"{UPLOAD_DIR}/{image.filename}"
        with open (image_path,"wb") as buffer:
            shutil.copyfileobj(image.file,buffer)
    new_product=Product(
        name=name,
        discription=discription,
        price=price,
        stock=stock,
        catagory=catagory,
        image=image_path

    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product

# route to see all products


@router.get("/",response_model=List[ProductResponce])
def get_all_products(db:session=Depends(get_db)):
    products=db.query(Product).all()
    return products

# route to update the product

@router.put("/{product_id}",response_model=ProductResponce,dependencies=[Depends(required_role("admin"))])
def update_product(
    product_id:int,
    name:str=Form(...,),
    discription:str=Form(...,),
    price:float=Form(...,),
    stock:int=Form(...,),
    catagory:str=Form(...,),
    image:UploadFile=File(None),
    db:session=Depends(get_db)):

    product=db.query(Product).filter(Product.id==product_id).first()
    if not product:
        raise HTTPException(status_code=400,detail="Product not found")
    product.name=name
    product.discription=discription
    product.price=price
    product.stock=stock
    product.catagory=catagory

# this is for to remove the old pic

    if image:
        if product.image and os.path.exists(product.image):
            os.remove(product.image)
# upload the new pic

        image_path=f"{UPLOAD_DIR}/{image.filename}"
        with open (image_path,"wb") as buffer:
            shutil.copyfileobj(image.file,buffer)
        
        product.image=image_path

    db.commit()
    db.refresh(product)
    return product

# make the route for admin to delete the product

@router.delete("/{product_id}",dependencies=[Depends(required_role("admin"))])
def delete_product(
    product_id:int,
    db:session=Depends(get_db)
):
    product=db.query(Product).filter(Product.id==product_id).first()
    if not product:
        raise HTTPException(status_code=400,detail="Product not found")
    if product.image and os.path.exists(product.image):
        os.remove(product.image)

    db.delete(product)
    db.commit()

    return{
        "message":"Product delete sucessfully"
    }



    
    















