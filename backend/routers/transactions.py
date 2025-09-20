from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from models import Transaction, get_db
from pydantic import BaseModel
from typing import List
import datetime

router = APIRouter()

class TransactionResponse(BaseModel):
    id: int
    tx_hash: str
    type: str
    certificate_id: int
    created_at: datetime.datetime

@router.get("/", response_model=List[TransactionResponse])
def get_transactions(db: Session = Depends(get_db)):
    txs = db.query(Transaction).all()
    return txs