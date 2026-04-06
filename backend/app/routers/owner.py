import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Category, MenuItem, Ingredient, Extra
from app.routers.auth import validate_session, SESSION_COOKIE_NAME, sessions
from app.schemas import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
    MenuItemCreate,
    MenuItemUpdate,
    MenuItemResponse,
    IngredientCreate,
    ExtraCreate,
)

router = APIRouter()


def get_current_owner(request: Request, db: Session = Depends(get_db)):
    session_id = request.cookies.get(SESSION_COOKIE_NAME)
    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session_data = validate_session(session_id)
    if not session_data:
        raise HTTPException(status_code=401, detail="Session expired")

    user = db.query(User).filter(User.id == session_data["user_id"]).first()
    if not user or user.role != "owner":
        raise HTTPException(status_code=403, detail="Only owners can access this")

    return user


@router.get("/categories", response_model=list[CategoryResponse])
def get_categories(db: Session = Depends(get_db), user=Depends(get_current_owner)):
    return db.query(Category).order_by(Category.display_order).all()


@router.post("/categories", response_model=CategoryResponse)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    db_category = Category(**category.dict())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: uuid.UUID,
    category: CategoryUpdate,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    db_category = db.query(Category).filter(Category.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    for key, value in category.dict().items():
        setattr(db_category, key, value)

    db.commit()
    db.refresh(db_category)
    return db_category


@router.delete("/categories/{category_id}")
def delete_category(
    category_id: uuid.UUID,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    db_category = db.query(Category).filter(Category.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(db_category)
    db.commit()
    return {"message": "Category deleted"}


@router.get("/menu-items", response_model=list[MenuItemResponse])
def get_menu_items(db: Session = Depends(get_db), user=Depends(get_current_owner)):
    return db.query(MenuItem).all()


@router.get("/menu-items/{item_id}", response_model=MenuItemResponse)
def get_menu_item(
    item_id: uuid.UUID, db: Session = Depends(get_db), user=Depends(get_current_owner)
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item


@router.post("/menu-items", response_model=MenuItemResponse)
def create_menu_item(
    item: MenuItemCreate, db: Session = Depends(get_db), user=Depends(get_current_owner)
):
    item_data = item.dict()
    ingredients_data = item_data.pop("ingredients", [])
    extras_data = item_data.pop("extras", [])

    db_item = MenuItem(**item_data)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)

    for ing in ingredients_data:
        db_ing = Ingredient(menu_item_id=db_item.id, **ing)
        db.add(db_ing)

    for extra in extras_data:
        db_extra = Extra(menu_item_id=db_item.id, **extra)
        db.add(db_extra)

    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/menu-items/{item_id}", response_model=MenuItemResponse)
def update_menu_item(
    item_id: uuid.UUID,
    item: MenuItemUpdate,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    db_item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    item_data = item.dict()
    for key, value in item_data.items():
        setattr(db_item, key, value)

    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete("/menu-items/{item_id}")
def delete_menu_item(
    item_id: uuid.UUID, db: Session = Depends(get_db), user=Depends(get_current_owner)
):
    db_item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    db.delete(db_item)
    db.commit()
    return {"message": "Menu item deleted"}


@router.post("/menu-items/{item_id}/ingredients", response_model=dict)
def add_ingredient(
    item_id: uuid.UUID,
    ingredient: IngredientCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    db_ing = Ingredient(menu_item_id=item_id, **ingredient.dict())
    db.add(db_ing)
    db.commit()
    db.refresh(db_ing)
    return {"id": str(db_ing.id), "name": db_ing.name, "is_default": db_ing.is_default}


@router.delete("/menu-items/{item_id}/ingredients/{ing_id}")
def remove_ingredient(
    item_id: uuid.UUID,
    ing_id: uuid.UUID,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    ingredient = (
        db.query(Ingredient)
        .filter(Ingredient.id == ing_id, Ingredient.menu_item_id == item_id)
        .first()
    )
    if not ingredient:
        raise HTTPException(status_code=404, detail="Ingredient not found")

    db.delete(ingredient)
    db.commit()
    return {"message": "Ingredient deleted"}


@router.post("/menu-items/{item_id}/extras", response_model=dict)
def add_extra(
    item_id: uuid.UUID,
    extra: ExtraCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    db_extra = Extra(menu_item_id=item_id, **extra.dict())
    db.add(db_extra)
    db.commit()
    db.refresh(db_extra)
    return {
        "id": str(db_extra.id),
        "name": db_extra.name,
        "price": float(db_extra.price),
    }


@router.delete("/menu-items/{item_id}/extras/{extra_id}")
def remove_extra(
    item_id: uuid.UUID,
    extra_id: uuid.UUID,
    db: Session = Depends(get_db),
    user=Depends(get_current_owner),
):
    extra = (
        db.query(Extra)
        .filter(Extra.id == extra_id, Extra.menu_item_id == item_id)
        .first()
    )
    if not extra:
        raise HTTPException(status_code=404, detail="Extra not found")

    db.delete(extra)
    db.commit()
    return {"message": "Extra deleted"}
