import os
from typing import List
try:
    from pydantic_settings import BaseSettings
except ImportError:
    from pydantic import BaseSettings

class Settings(BaseSettings):
    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    
    # CORS Configuration
    frontend_url: str = "http://localhost:3000"
    
    # Database Configuration
    database_url: str = "sqlite:///./certificate_system.db"
    
    # Blockchain Configuration
    blockchain_rpc_url: str = "http://127.0.0.1:7545"  # Default to Ganache
    contract_address: str = "0x0000000000000000000000000000000000000000"
    contract_abi_path: str = "./contract_abi.json"
    private_key: str = "your-private-key-here"
    network_name: str = "ganache"  # ganache, sepolia, mainnet
    chain_id: int = 1337  # 1337 for Ganache, 11155111 for Sepolia
    
    # JWT Configuration
    secret_key: str = "your-secret-key-change-this-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # Application Configuration
    app_name: str = "Blockchain Certificate System"
    debug: bool = True
    
    @property
    def cors_origins(self) -> List[str]:
        """Get CORS origins list"""
        return [
            self.frontend_url,
            self.frontend_url.replace("localhost", "127.0.0.1"),
        ]
    
    class Config:
        env_file = ".env"
        case_sensitive = False

# Create global settings instance
settings = Settings()