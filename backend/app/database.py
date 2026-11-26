from .config import settings
from motor.motor_asyncio import AsyncIOMotorClient

client = None
collection = None
_demo_leads: list[dict] = []

async def connect_db():
    global client, collection
    if not settings.demo_mode:
        client = AsyncIOMotorClient(settings.mongo_uri, serverSelectionTimeoutMS=3000)
        await client.admin.command("ping")
        collection = client[settings.database_name]["leads"]

async def close_db():
    if client:
        client.close()

async def insert_lead(doc: dict):
    if settings.demo_mode:
        _demo_leads.append(doc)
        return doc
    result = await collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc

async def list_leads():
    if settings.demo_mode:
        return list(reversed(_demo_leads))
    return await collection.find().sort("created_at", -1).to_list(length=500)

async def get_lead(lead_id: str):
    if settings.demo_mode:
        return next((x for x in _demo_leads if x["id"] == lead_id), None)
    from bson import ObjectId
    if not ObjectId.is_valid(lead_id):
        return None
    return await collection.find_one({"_id": ObjectId(lead_id)})

async def update_lead(lead_id: str, updates: dict):
    if settings.demo_mode:
        doc = await get_lead(lead_id)
        if doc: doc.update(updates)
        return doc
    from bson import ObjectId
    if not ObjectId.is_valid(lead_id): return None
    await collection.update_one({"_id": ObjectId(lead_id)}, {"$set": updates})
    return await get_lead(lead_id)

async def delete_lead(lead_id: str):
    if settings.demo_mode:
        doc = await get_lead(lead_id)
        if doc: _demo_leads.remove(doc)
        return bool(doc)
    from bson import ObjectId
    if not ObjectId.is_valid(lead_id): return False
    result = await collection.delete_one({"_id": ObjectId(lead_id)})
    return result.deleted_count > 0
