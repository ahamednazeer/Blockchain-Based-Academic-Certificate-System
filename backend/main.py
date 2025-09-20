from fastapi import FastAPI, Depends
from routers import certificates, admins, transactions, verify
from auth import get_current_user

app = FastAPI(title="Blockchain Certificate System", version="1.0.0")

app.include_router(certificates.router, prefix="/certificates", tags=["certificates"])
app.include_router(admins.router, prefix="/admins", tags=["admins"])
app.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
app.include_router(verify.router, prefix="/verify", tags=["verify"])

@app.get("/")
def read_root():
    return {"message": "Blockchain Certificate System API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)