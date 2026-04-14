const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../expenses.json');


const loadExpenses = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) return [];
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
};


const saveExpenses = (expenses) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
};


const addExpense = (amount, category, description) => {
    if (!amount || !category) {
        console.log(' Помилка: Вкажіть суму та категорію!');
        return;
    }
    const expenses = loadExpenses();
    const newExpense = {
        id: Date.now(),
        amount: parseFloat(amount),
        category: category.toLowerCase(),
        description: description || 'Без опису',
        date: new Date().toISOString().split('T')[0]
    };
    expenses.push(newExpense);
    saveExpenses(expenses);
    console.log(` Додано: ${amount} грн у категорію "${category}"`);
};


const listExpenses = (filter) => {
    const expenses = loadExpenses();
    let result = expenses;

    if (filter) {
        result = expenses.filter(e => 
            e.category === filter.toLowerCase() || e.date === filter
        );
    }
    
    if (result.length === 0) {
        console.log('Тут поки порожньо...');
    } else {
        console.table(result);
    }
};


const showStats = (category) => {
    const expenses = loadExpenses();
    let targetExpenses = category 
        ? expenses.filter(e => e.category === category.toLowerCase())
        : expenses;

    const total = targetExpenses.reduce((sum, e) => sum + e.amount, 0);
    const label = category ? `у категорії "${category}"` : 'за весь час';
    console.log(` Загальна сума ${label}: ${total.toFixed(2)} грн`);
};


const [,, command, ...args] = process.argv;

switch (command) {
    case 'add':
        addExpense(args[0], args[1], args[2]);
        break;
    case 'list':
        listExpenses(args[0]);
        break;
    case 'stats':
        showStats(args[0]);
        break;
    default:
        console.log(`
📱 CLI Калькулятор витрат
Команди:
  node src/index.js add [сума] [категорія] [опис]
  node src/index.js list [категорія або дата]
  node src/index.js stats [опціонально: категорія]
        `);
}