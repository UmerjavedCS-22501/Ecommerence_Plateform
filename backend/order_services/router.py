from fastapi import APIRouter,HTTPException,Depends
from typing import List
from sqlalchemy.orm import session
from database import get_db
from user_services.routes import get_current_user
from order_services.model import Order,OrderItem
from order_services.schema import orderitemResponce,orderResponce
from cart_services.model import CartItem
from product_services.model import Product
from user_services.admin import  required_role

router=APIRouter(prefix="/orders",tags=["Orders"])

@router.post("/",response_model=orderResponce)
def Place_order(
    db:session=Depends(get_db),
    current_user=Depends(get_current_user)
):
    cart_items=db.query(CartItem).filter(CartItem.user_id==current_user.id).all()
    if not cart_items:
        raise HTTPException(status_code=400,detail="Cart is empty")
    total_price=0
    for item in cart_items:
        total_price +=item.quantity*item.product.price

    order=Order(
        user_id=current_user.id,
        total_price=total_price
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    for item in cart_items:
        order_item=OrderItem(
            order_id=order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            price=item.product.price
    
        )
        db.add(order_item)

        item.product.stock -=item.quantity
    for item in cart_items:
                
                db.delete(item)

    db.commit()
    db.refresh(order)

    return order

@router.get("/me",response_model=list[orderResponce])
def my_order(
      db:session=Depends(get_db),
      current_user=Depends(get_current_user)
):
      orders= db.query(Order).filter(Order.user_id==current_user.id).all()
      if not orders:
            raise HTTPException(status_code=400,detail="orders not found")
      return orders

@router.get("/",response_model=list[orderResponce],dependencies=[Depends(required_role("admin"))])
def get_all_orders(
      db:session=Depends(get_db)    
):
      return db.query(Order).all()


@router.put(
    "/{order_id}/status",
    dependencies=[Depends(required_role("admin"))]
)
def update_order_status(
    order_id: int,
    status: str,
    db: session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.status = status
    db.commit()
    return {"message": "Order status updated"}
