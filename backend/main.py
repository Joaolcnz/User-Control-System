from fastapi import FastAPI
from pydantic import BaseModel
from contextlib import asynccontextmanager
import sqlite3
from starlette.exceptions import HTTPException
from fastapi.middleware.cors import CORSMiddleware


from starlette.requests import Request

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Código de inicialização (startup)
    app.state.conn = sqlite3.connect("banco.db", check_same_thread=False)
    cursor = app.state.conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY,
        nome TEXT NOT NULL,
        email TEXT NOT NULL,
        senha TEXT NOT NULL
    )
    """)
    app.state.conn.commit()

    yield

    app.state.conn.close()

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserCreate(BaseModel):
    nome: str
    email: str
    senha: str

@app.get("/")
def teste():
    return {"teste": "API esta funcionando"}

@app.post("/usuarios")
def criar_usuario(dados: UserCreate, request: Request):
    conn = request.app.state.conn
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO usuarios (nome, email, senha)
    VALUES (?, ?, ?)
    """, (dados.nome, dados.email, dados.senha)
    )

    conn.commit()

    return {
        "id": cursor.lastrowid,
        "nome": dados.nome,
        "email": dados.email
    }

@app.get("/usuarios")
def consultar_usuarios(request: Request):
    conn = request.app.state.conn
    cursor = conn.cursor()

    cursor.execute("""
    SELECT id, nome, email FROM usuarios
    
    """)
    lista = cursor.fetchall()
    listanova = []
    for user in lista:
        usuario = {
            "id" : user[0],
            "nome": user[1],
            "email": user[2]
        }
        listanova.append(usuario)

    return listanova

@app.get("/usuarios/{id}")
def consultar_usuario(id: int, request: Request):
    conn = request.app.state.conn
    cursor = conn.cursor()

    cursor.execute("""
    SELECT id, nome, email FROM usuarios WHERE id = ?
    """, (id,))

    user = cursor.fetchone()

    if user is None:
        return {"Erro": "Usuario nao encontrado!"}

    return {
        "id": user[0],
        "nome": user[1],
        "email": user[2]
    }

@app.delete("/usuarios/{id}")
def deletar_usuario(id: int, request: Request):
    conn = request.app.state.conn
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM usuarios WHERE id = ?
        """, (id,)
    )

    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    conn.commit()
    return {"mensagem": "Usuario deletado!"}

@app.put("/usuarios/{id}")
def atualizar_dados(id: int, dados: UserCreate, request: Request):
    conn = request.app.state.conn
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE usuarios
        SET nome = ?, email = ?, senha = ?
        WHERE id = ?
    """, (dados.nome, dados.email, dados.senha, id))

    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    conn.commit()
    return {"mensagem": "Dados alterados!"}

