from fastapi import APIRouter,HTTPException,Depends,status
from user_services.schema import UserCreate,UserLogin,UserResponse,Token
from database import get_db,sessionlocal,Base
from user_services.model import User
from user_services.auth import password_hash,verify_password,create_access_token,decode_access_token
from fastapi.security import OAuth2PasswordBearer,APIKeyHeader
from sqlalchemy.orm import session

router=APIRouter(prefix="/user",tags=["User"])
# oauth_scheme=OAuth2PasswordBearer(tokenUrl="/users/login")
api_key_header = APIKeyHeader(name="Authorization", auto_error=False)

#route to register user

@router.post('/register_user',response_model=UserResponse)

def register(user:UserCreate,db:session=Depends(get_db)):
    db_user=db.query(User).filter(
        (User.username==user.username)|(User.email==user.email)
    ).first()
    if db_user:
        raise HTTPException(status_code=400,detail="User already exist")
    hash_password=password_hash(user.password)
    new_user=User(username=user.username,email=user.email,password=hash_password)

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

# login route

@router.post('/Login',response_model=Token)
def login(user:UserLogin,db:session=Depends(get_db)):
    db_user=db.query(User).filter(User.username==user.username).first()
    if not db_user or not verify_password(user.password,db_user.password):
        raise HTTPException(status_code=401,detail="user not found/ not valid user")
    token=create_access_token({"user_id":db_user.id})
    return{"acess_token":token, "token_type":"Bearer"}
# get current user

def get_current_user(api_key: str = Depends(api_key_header), db: session = Depends(get_db)):
    if api_key is None:
        raise HTTPException(status_code=401, detail="Missing token")
    
    # Remove 'Bearer ' prefix if pasted
    if api_key.startswith("Bearer "):
        token = api_key[7:]
    else:
        token = api_key
    
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == payload.get("user_id")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user


@router.get("/me",response_model=UserResponse)
def read_user_me(current_user:User=Depends(get_current_user)):
    return current_user


    

