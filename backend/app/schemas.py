from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from decimal import Decimal


class UserBase(BaseModel):
    username: str
    role: str


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: UUID

    class Config:
        from_attributes = True


class CategoryBase(BaseModel):
    name: str
    display_order: int = 0


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(CategoryBase):
    pass


class CategoryResponse(CategoryBase):
    id: UUID

    class Config:
        from_attributes = True


class IngredientBase(BaseModel):
    name: str
    is_default: bool = True


class IngredientCreate(IngredientBase):
    pass


class IngredientResponse(IngredientBase):
    id: UUID

    class Config:
        from_attributes = True


class ExtraBase(BaseModel):
    name: str
    price: Decimal


class ExtraCreate(ExtraBase):
    pass


class ExtraResponse(ExtraBase):
    id: UUID

    class Config:
        from_attributes = True


class MenuItemBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: Decimal
    image_url: Optional[str] = None
    is_available: bool = True
    category_id: UUID


class MenuItemCreate(MenuItemBase):
    ingredients: Optional[List[IngredientCreate]] = []
    extras: Optional[List[ExtraCreate]] = []


class MenuItemUpdate(MenuItemBase):
    pass


class MenuItemResponse(MenuItemBase):
    id: UUID
    ingredients: List[IngredientResponse] = []
    extras: List[ExtraResponse] = []

    class Config:
        from_attributes = True


class MenuItemWithDetailsResponse(MenuItemResponse):
    pass


class OrderItemCreate(BaseModel):
    menu_item_id: UUID
    unit_price: Decimal
    notes: Optional[str] = None
    removed_ingredients: List[str] = []
    added_extras: List[dict] = []


class OrderItemResponse(BaseModel):
    id: UUID
    menu_item_id: UUID
    unit_price: Decimal
    notes: Optional[str] = None
    removed_ingredients: List[str] = []
    added_extras: List[dict] = []

    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]


class OrderResponse(BaseModel):
    id: UUID
    status: str
    total_price: Decimal
    created_at: str
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True
