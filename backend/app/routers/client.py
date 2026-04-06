import uuid
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    Category,
    MenuItem,
    Order,
    OrderItem,
    OrderItemRemovedIngredient,
    OrderItemExtra,
)
from app.schemas import OrderCreate, OrderResponse

router = APIRouter()


@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).order_by(Category.display_order).all()
    result = []
    for cat in categories:
        items = (
            db.query(MenuItem)
            .filter(MenuItem.category_id == cat.id, MenuItem.is_available == True)
            .all()
        )
        result.append(
            {
                "id": str(cat.id),
                "name": cat.name,
                "display_order": cat.display_order,
                "items": [
                    {
                        "id": str(i.id),
                        "name": i.name,
                        "description": i.description,
                        "price": float(i.price),
                        "image_url": i.image_url,
                    }
                    for i in items
                ],
            }
        )
    return result


@router.get("/menu-items/{item_id}")
def get_menu_item(item_id: uuid.UUID, db: Session = Depends(get_db)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    return {
        "id": str(item.id),
        "name": item.name,
        "description": item.description,
        "price": float(item.price),
        "image_url": item.image_url,
        "category_id": str(item.category_id),
        "ingredients": [
            {"id": str(i.id), "name": i.name, "is_default": i.is_default}
            for i in item.ingredients
        ],
        "extras": [
            {"id": str(e.id), "name": e.name, "price": float(e.price)}
            for e in item.extras
        ],
    }


@router.post("/orders", response_model=OrderResponse)
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    total_price = Decimal("0.0")
    order_items_data = []

    for item in order.items:
        total_price += item.unit_price
        for extra in item.added_extras:
            total_price += Decimal(str(extra.get("price", 0)))
        order_items_data.append(item)

    db_order = Order(total_price=total_price)
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    for item_data in order_items_data:
        db_item = OrderItem(
            order_id=db_order.id,
            menu_item_id=item_data.menu_item_id,
            unit_price=item_data.unit_price,
            notes=item_data.notes,
        )
        db.add(db_item)
        db.commit()
        db.refresh(db_item)

        for ing_name in item_data.removed_ingredients:
            db_ing = OrderItemRemovedIngredient(
                order_item_id=db_item.id, ingredient_name=ing_name
            )
            db.add(db_ing)

        for extra in item_data.added_extras:
            db_extra = OrderItemExtra(
                order_item_id=db_item.id,
                extra_name=extra.get("name", ""),
                extra_price=Decimal(str(extra.get("price", 0))),
            )
            db.add(db_extra)

    db.commit()

    return {
        "id": str(db_order.id),
        "status": db_order.status.value,
        "total_price": float(db_order.total_price),
        "created_at": db_order.created_at,
        "items": [],
    }


@router.get("/orders/{order_id}")
def get_order(order_id: uuid.UUID, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return {
        "id": str(order.id),
        "status": order.status.value,
        "total_price": float(order.total_price),
        "created_at": order.created_at,
    }
