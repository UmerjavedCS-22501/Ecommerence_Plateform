from fastapi import FastAPI
from user_services.model import User
from database import Base,engine
from user_services.routes import router as user_router
from product_services.routes import router as product_router
from fastapi.staticfiles import StaticFiles
from cart_services.routes import router as cart_router
from order_services.router import router as order_router
from payment_services.routes import router as payment_route




from fastapi.middleware.cors import CORSMiddleware

app=FastAPI(title="E_commerence_plateform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/media", StaticFiles(directory="media"), name="media")

@app.on_event('startup')
def create_table():
    Base.metadata.create_all(bind=engine)

@app.get('/')
def root():
    return{
        "message":"server in runing you are online"
    }
    
app.include_router(user_router)
app.include_router(product_router)
app.include_router(cart_router)
app.include_router(order_router)
app.include_router(payment_route)

