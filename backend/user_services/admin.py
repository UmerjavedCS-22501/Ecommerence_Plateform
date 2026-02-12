from fastapi import Depends,HTTPException
from user_services.routes import get_current_user
from user_services.model import User

def required_role(role:str):
    def role_cheaker(current_user:User=Depends(get_current_user)):
        if current_user.role!=role:
            raise HTTPException(status_code=400,detail="not uthorized")
        return current_user
    return role_cheaker