from fastapi import WebSocket, WebSocketDisconnect
from typing import Dict, List, Any
import asyncio


class ConnectionManager:
    """WebSocket 连接管理器，负责维护所有活跃的 WebSocket 连接"""

    def __init__(self):
        # task_id -> list of websockets
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, task_id: str):
        """处理新的 WebSocket 连接"""
        await websocket.accept()
        if task_id not in self.active_connections:
            self.active_connections[task_id] = []
        self.active_connections[task_id].append(websocket)

    def disconnect(self, websocket: WebSocket, task_id: str):
        """处理断开连接，清理连接列表"""
        if task_id in self.active_connections:
            self.active_connections[task_id] = [
                ws for ws in self.active_connections[task_id]
                if ws != websocket
            ]
            if not self.active_connections[task_id]:
                del self.active_connections[task_id]

    async def send_progress(self, task_id: str, data: Dict[str, Any]):
        """
        向指定任务的所有客户端发送进度更新

        Args:
            task_id: 任务 ID
            data: 要发送的进度数据
        """
        if task_id in self.active_connections:
            disconnected = []
            for websocket in self.active_connections[task_id]:
                try:
                    await websocket.send_json(data)
                except Exception:
                    disconnected.append(websocket)

            # 清理已断开的连接
            for ws in disconnected:
                self.disconnect(ws, task_id)

    async def broadcast(self, data: Dict[str, Any]):
        """
        广播消息到所有活跃连接

        Args:
            data: 要广播的数据
        """
        for task_id, connections in self.active_connections.items():
            for websocket in connections:
                try:
                    await websocket.send_json(data)
                except Exception:
                    pass


# 全局连接管理器实例
manager = ConnectionManager()

# FastAPI 路由
from fastapi import APIRouter

router = APIRouter()


@router.websocket("/ws/tasks/{task_id}")
async def websocket_endpoint(websocket: WebSocket, task_id: str):
    """
    WebSocket 端点，接收任务进度更新

    Args:
        websocket: WebSocket 连接对象
        task_id: 要监听的任务 ID
    """
    await manager.connect(websocket, task_id)
    try:
        # 发送连接成功消息
        await websocket.send_json({
            "type": "connected",
            "task_id": task_id,
            "message": "Connected to task progress stream"
        })

        # 保持连接，处理客户端消息（心跳等）
        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
                # 处理心跳消息
                if data == "ping":
                    await websocket.send_text("pong")
            except asyncio.TimeoutError:
                # 30 秒无消息，主动发送心跳保持连接
                await websocket.send_json({"type": "heartbeat"})
    except WebSocketDisconnect:
        manager.disconnect(websocket, task_id)


def get_manager() -> ConnectionManager:
    """获取全局连接管理器（用于依赖注入）"""
    return manager
