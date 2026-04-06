import uuid
from sqlalchemy import Column, String, Boolean, Numeric, Text, ForeignKey, Enum, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import enum


class UserRole(str, enum.Enum):
    owner = "owner"
    client = "client"


class OrderStatus(str, enum.Enum):
    pending = "pending"
    preparing = "preparing"
    ready = "ready"
    completed = "completed"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(100), unique=True, nullable=False)
    password = Column(Text, nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))


class Category(Base):
    __tablename__ = "categories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    display_order = Column(Integer, default=0)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))
    menu_items = relationship("MenuItem", back_populates="category")


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    category_id = Column(UUID(as_uuid=True), ForeignKey("categories.id"))
    name = Column(String(200), nullable=False)
    description = Column(Text)
    price = Column(Numeric(10, 2), nullable=False)
    image_url = Column(Text)
    is_available = Column(Boolean, default=True)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))

    category = relationship("Category", back_populates="menu_items")
    ingredients = relationship(
        "Ingredient", back_populates="menu_item", cascade="all, delete-orphan"
    )
    extras = relationship(
        "Extra", back_populates="menu_item", cascade="all, delete-orphan"
    )


class Ingredient(Base):
    __tablename__ = "ingredients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    menu_item_id = Column(UUID(as_uuid=True), ForeignKey("menu_items.id"))
    name = Column(String(100), nullable=False)
    is_default = Column(Boolean, default=True)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))

    menu_item = relationship("MenuItem", back_populates="ingredients")


class Extra(Base):
    __tablename__ = "extras"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    menu_item_id = Column(UUID(as_uuid=True), ForeignKey("menu_items.id"))
    name = Column(String(100), nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))

    menu_item = relationship("MenuItem", back_populates="extras")


class Order(Base):
    __tablename__ = "orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    status = Column(Enum(OrderStatus), default=OrderStatus.pending)
    total_price = Column(Numeric(10, 2), nullable=False)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))
    order_items = relationship(
        "OrderItem", back_populates="order", cascade="all, delete-orphan"
    )


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_id = Column(UUID(as_uuid=True), ForeignKey("orders.id"))
    menu_item_id = Column(UUID(as_uuid=True), ForeignKey("menu_items.id"))
    unit_price = Column(Numeric(10, 2), nullable=False)
    notes = Column(Text)
    created_at = Column(String, default=lambda: str(uuid.uuid4()))

    order = relationship("Order", back_populates="order_items")
    removed_ingredients = relationship(
        "OrderItemRemovedIngredient",
        back_populates="order_item",
        cascade="all, delete-orphan",
    )
    added_extras = relationship(
        "OrderItemExtra", back_populates="order_item", cascade="all, delete-orphan"
    )


class OrderItemRemovedIngredient(Base):
    __tablename__ = "order_item_removed_ingredients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_item_id = Column(UUID(as_uuid=True), ForeignKey("order_items.id"))
    ingredient_name = Column(String(100), nullable=False)

    order_item = relationship("OrderItem", back_populates="removed_ingredients")


class OrderItemExtra(Base):
    __tablename__ = "order_item_extras"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    order_item_id = Column(UUID(as_uuid=True), ForeignKey("order_items.id"))
    extra_name = Column(String(100), nullable=False)
    extra_price = Column(Numeric(10, 2), nullable=False)

    order_item = relationship("OrderItem", back_populates="added_extras")
