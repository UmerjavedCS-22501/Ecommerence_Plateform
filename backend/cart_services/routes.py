from fastapi import APIRouter,HTTPException,Depends
from typing import List
from sqlalchemy.orm import session
from database import get_db
from user_services.routes import get_current_user
from cart_services.model import CartItem
from cart_services.scheme import CartItemCreate,CartItemResponce

router=APIRouter(prefix="/cart",tags=["Cart"])

# route to add products in your cart

@router.post("/",response_model=CartItemResponce)
def add_to_cart(item:CartItemCreate,current_user=Depends(get_current_user),db:session=Depends(get_db)):
    cart_item=db.query(CartItem).filter(
        CartItem.user_id==current_user.id,
        CartItem.product_id==item.product_id
    ).first()
    if cart_item:
        cart_item.quantity +=item.quantity
    else:
        cart_item=CartItem(
            user_id=current_user.id,
            product_id=item.product_id,
            quantity=item.quantity
        )
    db.add(cart_item)
    db.commit()
    db.refresh(cart_item)

    return cart_item

# route to see all your carts

@router.get("/",response_model=List[CartItemResponce])
def get_all_carts(current_user=Depends(get_current_user),db:session=Depends(get_db)):
    cart_item=db.query(CartItem).filter(CartItem.user_id==current_user.id).all()
    return cart_item

# route to update the quantity of items in cart

@router.put("/{item_id}",response_model=CartItemResponce)
def update_cart_item(item_id:int,quantity:int,current_user=Depends(get_current_user),
                     db:session=Depends(get_db)):
    cart_item=db.query(CartItem).filter(
        CartItem.id==item_id,
        CartItem.user_id==current_user.id
    ).first()
    if not cart_item:
        raise HTTPException(status_code=400,detail="item not found")
    cart_item.quantity=quantity
    db.commit()
    db.refresh(cart_item)
    return cart_item

#route to delete the cart item
@router.delete("/{item_id}")
def delete_cart_item(item_id:int,current_user=Depends(get_current_user),db:session=Depends(get_db)):
    cart_item=db.query(CartItem).filter(
        CartItem.id==item_id,
        CartItem.user_id==current_user.id
    ).first()
     
    if not cart_item:
        raise HTTPException(status_code=400,detail="item not found")
    db.delete(cart_item)
    db.commit()
    return {
        "message":"item delete sucessfully"
    }