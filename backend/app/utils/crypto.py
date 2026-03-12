"""API Key encryption and decryption utilities using Fernet symmetric encryption."""
from cryptography.fernet import Fernet
from app.config import settings
import base64
import os


def get_encryption_key() -> bytes:
    """
    获取加密密钥。

    优先从 settings.SECRET_KEY 派生密钥；
    若未配置，则从 .encryption_key 文件读取，不存在时生成并保存。

    Returns:
        Fernet 兼容的 URL-safe base64 编码密钥（32 字节）
    """
    key_str = settings.SECRET_KEY
    if key_str and key_str != "your-secret-key-change-in-production":
        # 将字符串密钥填充/截断至 32 字节，再转为 Fernet 格式
        raw = key_str.encode().ljust(32)[:32]
        return base64.urlsafe_b64encode(raw)

    # 回退到文件密钥
    key_file = ".encryption_key"
    if os.path.exists(key_file):
        with open(key_file, "rb") as f:
            return f.read()

    key = Fernet.generate_key()
    with open(key_file, "wb") as f:
        f.write(key)
    return key


# 模块级 Fernet 单例
_fernet: Fernet | None = None


def get_fernet() -> Fernet:
    """
    获取 Fernet 实例（单例）。

    Returns:
        已初始化的 Fernet 实例
    """
    global _fernet
    if _fernet is None:
        _fernet = Fernet(get_encryption_key())
    return _fernet


def encrypt_api_key(api_key: str) -> bytes:
    """
    加密 API Key。

    Args:
        api_key: 明文 API Key

    Returns:
        加密后的 bytes；若输入为空则返回 b''
    """
    if not api_key:
        return b""
    return get_fernet().encrypt(api_key.encode())


def decrypt_api_key(encrypted: bytes) -> str:
    """
    解密 API Key。

    Args:
        encrypted: 加密的 bytes

    Returns:
        明文 API Key；若输入为空则返回空字符串

    Raises:
        cryptography.fernet.InvalidToken: 密文无效或密钥不匹配时抛出
    """
    if not encrypted:
        return ""
    return get_fernet().decrypt(encrypted).decode()


if __name__ == "__main__":
    test_key = "sk-test123456"
    encrypted = encrypt_api_key(test_key)
    decrypted = decrypt_api_key(encrypted)
    assert decrypted == test_key, "Encryption/Decryption test failed"
    print("Crypto test passed")
