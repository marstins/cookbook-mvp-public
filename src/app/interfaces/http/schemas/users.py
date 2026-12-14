from datetime import datetime

from pydantic import BaseModel, EmailStr, Field
from pydantic.config import ConfigDict


class CreateUserSchema(BaseModel):
    model_config = ConfigDict(title='CreateUserSchema')

    name: str = Field(min_length=5, max_length=20, title='User name')
    email: EmailStr = Field(min_length=5, max_length=30, title='User email')
    password: str = Field(min_length=8, max_length=30, title='User password')


class UpdateUserPasswordSchema(BaseModel):
    model_config = ConfigDict(title='UpdateUserPasswordSchema')

    email: EmailStr = Field(min_length=5, max_length=30, title='User email')
    old_password: str = Field(min_length=8, max_length=30, title='User old password')
    new_password: str = Field(min_length=8, max_length=30, title='User new password')


class UpdateUserNameSchema(BaseModel):
    model_config = ConfigDict(title='UpdateUserNameSchema')

    email: EmailStr = Field(min_length=5, max_length=30, title='User email')
    new_name: str = Field(min_length=5, max_length=20, title='User new name')


class UserResponseSchema(BaseModel):
    model_config = ConfigDict(title='UserResponseSchema', from_attributes=True)

    id: str = Field(max_length=36, title='User id')
    name: str = Field(min_length=5, max_length=20, title='User name')
    email: EmailStr = Field(min_length=5, max_length=30, title='User email')
    created_at: datetime = Field(title='User creation date')
