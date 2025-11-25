const express = require('express');
const supabaseClient = require('@supabase/supabase-js');
const morgan = require('morgan');
const cors = require("cors");
const fetch = require('node-fetch'); // Garante que a rede funcione na AWS

const app = express();

const corsOptions = {
    origin: '*',
    credentials: true,
    optionSuccessStatus: 200,
}

app.use(cors(corsOptions));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- CONFIGURAÇÃO SUPABASE (Blindada contra erro de Fetch) ---
const supabase = supabaseClient.createClient(
    'https://ixirvctktuegoslokjyl.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4aXJ2Y3RrdHVlZ29zbG9ranlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MDI3NjksImV4cCI6MjA3ODM3ODc2OX0.GOBIPqeTRjDDvIYsWT9ZMAppBSnaLIOItokxSHuGrdI',
    {
        auth: { persistSession: false },
        global: { fetch: fetch } // Força o uso do fetch compatível com IPv4
    }
);

// --- ROTAS ---

// GET: Listar todos
app.get('/products', async (req, res) => {
    const { data, error } = await supabase
        .from('products')
        .select()
        .order('created_at', { ascending: false }); // Ordena do mais novo para o mais velho

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// GET: Pegar um só
app.get('/products/:id', async (req, res) => {
    const { data, error } = await supabase
        .from('products')
        .select()
        .eq('id', req.params.id)
        .single(); // Traz um objeto único, não um array

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// POST: Criar Produto (Melhorado para retornar o objeto criado)
app.post('/products', async (req, res) => {
    const { data, error } = await supabase
        .from('products')
        .insert({
            name: req.body.name,
            description: req.body.description || "Sem descrição",
            price: req.body.price,
        })
        .select(); // <--- IMPORTANTE: Retorna o item criado

    if (error) {
        console.error("Erro ao criar:", error);
        return res.status(500).json({ error: error.message });
    }

    // Retorna JSON com status 201 (Created)
    res.status(201).json(data);
    console.log("Produto criado:", req.body.name);
});

// PUT: Atualizar Produto (Melhorado para retornar JSON)
app.put('/products/:id', async (req, res) => {
    const { data, error } = await supabase
        .from('products')
        .update({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price
        })
        .eq('id', req.params.id)
        .select(); // Retorna o dado atualizado

    if (error) {
        console.error("Erro ao atualizar:", error);
        return res.status(500).json({ error: error.message });
    }
    
    // Retorna JSON confirmando
    res.json({ message: "Atualizado com sucesso!", product: data });
});

// DELETE: Deletar Produto (Melhorado para retornar JSON)
app.delete('/products/:id', async (req, res) => {
    console.log("Tentando deletar ID:", req.params.id);
    const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', req.params.id);

    if (error) {
        console.error("Erro ao deletar:", error);
        return res.status(500).json({ error: error.message });
    }
    
    // Retorna JSON confirmando (O front precisa disso pra não dar erro)
    res.json({ message: "Deletado com sucesso!", id: req.params.id });
});

app.get('/', (req, res) => res.send("API Funcionando! 🚀"));

app.listen(3000, () => {
    console.log(`> Servidor rodando na porta 3000`);
});