const express = require('express');
const supabaseClient = require('@supabase/supabase-js');
const morgan = require('morgan');
// const bodyParser = require('body-parser'); // <-- Não é mais necessário
const cors = require("cors");

const app = express();

const corsOptions = {
    origin: '*',
    credentials: true,
    optionSuccessStatus: 200,
}

app.use(cors(corsOptions)); // Use this after the variable declaration

// using morgan for logs
app.use(morgan('combined'));

// Substitua o 'body-parser' pelo middleware nativo do Express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const supabase =
    supabaseClient.createClient('https://ixirvctktuegoslokjyl.supabase.co',
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4aXJ2Y3RrdHVlZ29zbG9ranlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MDI3NjksImV4cCI6MjA3ODM3ODc2OX0.GOBIPqeTRjDDvIYsWT9ZMAppBSnaLIOItokxSHuGrdI');

app.get('/products', async (req, res) => {
    const { data, error } = await supabase
        .from('products')
        .select()

    if (error) {
        return res.status(500).send(error);
    }
    res.send(data);
    console.log(`Listou produtos`);
});

app.get('/products/:id', async (req, res) => {
    console.log("id = " + req.params.id);
    const { data, error } = await supabase
        .from('products')
        .select()
        .eq('id', req.params.id)

    if (error) {
        return res.status(500).send(error);
    }
    res.send(data);
    // Use vírgula para logar objetos e arrays corretamente
    console.log("retorno ", data);
});

app.post('/products', async (req, res) => {
    const { error } = await supabase
        .from('products')
        .insert({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
        })

    if (error) {
        console.error("Erro ao criar:", error);
        return res.status(500).send(error);
    }

    // Isso agora só executa se NÃO houver erro
    res.status(201).send("created!!");
    console.log("Criado: " + req.body.name);
});

app.put('/products/:id', async (req, res) => {
    const { error } = await supabase
        .from('products')
        .update({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price
        })
        .eq('id', req.params.id)

    if (error) {
        console.error("Erro ao atualizar:", error);
        // **IMPORTANTE: Use 'return'**
        return res.status(500).send(error);
    }
    res.send("updated!!");
});

app.delete('/products/:id', async (req, res) => {
    console.log("delete: " + req.params.id);
    const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', req.params.id)

    if (error) {
        console.error("Erro ao deletar:", error);
        // **IMPORTANTE: Use 'return'**
        return res.status(500).send(error);
    }
    res.send("deleted!!");
    console.log("delete: " + req.params.id);
});

app.get('/', (req, res) => {
    res.send("Hello I am working my friend Supabase <3");
});

app.get('*', (req, res) => {
    res.send("Hello again I am working my friend to the moon and behind <3");
});

app.listen(3000, () => {
    console.log(`> Ready on http://localhost:3000`);
});