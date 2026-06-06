// --------------------
// データ
// --------------------

let appData = JSON.parse(
    localStorage.getItem("moneyApp")
) || {

    startBalance: 0,
    savingGoal: 0,

    income: [],
    expenses: [],

    fatherFood: {
        balance: 0,
        history: []
    },

    fixedBills: [],
    lastResetMonth: new Date().getMonth()
};

// --------------------
// 保存
// --------------------

function saveData() {

    localStorage.setItem(
        "moneyApp",
        JSON.stringify(appData)
    );

}

function checkMonthlyReset(){

    const currentMonth =
        new Date().getMonth();

    if(
        appData.lastResetMonth !== currentMonth
    ){

        appData.fixedBills.forEach(item=>{

            item.paid = false;

        });

        appData.lastResetMonth =
            currentMonth;

        saveData();

    }

}
// --------------------
// タブ切替
// --------------------

const pages =
document.querySelectorAll(".page");

const navButtons =
document.querySelectorAll(".bottom-nav button");

navButtons.forEach((button,index)=>{

    button.addEventListener("click",()=>{

        pages.forEach(page=>{
            page.classList.remove("active");
        });

        pages[index].classList.add("active");

    });

});

// --------------------
// 残高計算
// --------------------

function calculateBalance(){

    let incomeTotal = 0;

    appData.income.forEach(item=>{
        incomeTotal += Number(item.amount);
    });

    let expenseTotal = 0;

    appData.expenses.forEach(item=>{
        expenseTotal += Number(item.amount);
    });

    return (
        Number(appData.startBalance)
        + incomeTotal
        - expenseTotal
    );

}
// --------------------
// 未払い残高
// --------------------
function getUnpaidFixedTotal(){

    let total = 0;

    appData.fixedBills.forEach(item=>{

        if(!item.paid){
            total += Number(item.amount);
        }

    });

    return total;

}

// --------------------
// 父食費残高
// --------------------

function getFatherFoodBalance(){

    return appData.fatherFood.balance;

}

// --------------------
// 自由に使えるお金
// --------------------

function getFreeMoney(){

    let unpaid = 0;

    appData.fixedBills.forEach(item=>{

        if(!item.paid){

            unpaid += Number(item.amount);

        }

    });

    return (
        calculateBalance()
        - unpaid
        - Number(appData.savingGoal)
    );

}

// --------------------
// 入力後フォームを空
// --------------------
function clearInputs(...ids){

    ids.forEach(id => {

        const el =
            document.getElementById(id);

        if(el){

            el.value = "";

        }

    });

}

// --------------------
// ホーム表示更新
// --------------------

function updateHome(){

    const current =
        calculateBalance();

    const unpaid =
        getUnpaidFixedTotal();

    const afterBills =
        current - unpaid;

    document.getElementById("currentBalance").textContent =
        "¥" + current.toLocaleString();

    document.getElementById("fatherFoodHome").textContent =
        "¥" + appData.fatherFood.balance.toLocaleString();

    document.getElementById("freeMoneyHome").textContent =
        "¥" + getFreeMoney().toLocaleString();

    document.getElementById("unpaidBillsHome").textContent =
        "¥" + unpaid.toLocaleString();

    document.getElementById("afterBillsHome").textContent =
        "¥" + afterBills.toLocaleString();

        const balanceElement =
    document.getElementById("currentBalance");

if(current >= 0){

    balanceElement.classList.remove(
        "balance-negative"
    );

    balanceElement.classList.add(
        "balance-positive"
    );

}else{

    balanceElement.classList.remove(
        "balance-positive"
    );

    balanceElement.classList.add(
        "balance-negative"
    );

}


}
// --------------------
// 初期表示
// --------------------

updateHome();
saveData();
// ====================
// 収入追加
// ====================

document
.getElementById("addIncomeBtn")
?.addEventListener("click", () => {

    const title =
        document.getElementById("incomeTitle").value;

    const amount =
        Number(
            document.getElementById("incomeAmount").value
        );

    if (!title || !amount) return;

    appData.income.push({
        id: Date.now(),
        title,
        amount
    });

    saveData();

    clearInputs(
        "incomeTitle",
        "incomeAmount"
    );

    renderIncome();

    updateHome();

});

// ====================
// 収入一覧
// ====================

function renderIncome() {

    const list =
        document.getElementById("incomeList");

    if (!list) return;

    list.innerHTML = "";

    appData.income
        .slice()
        .reverse()
        .forEach(item => {

            list.innerHTML += `
            <div class="list-item">

                <div class="list-title">
                    ${item.title}
                </div>

                <div class="list-sub">
                    ¥${item.amount.toLocaleString()}
                </div>

                <div class="action-buttons">

                    <button class="edit-btn" onclick="editIncome(${item.id})">
                        編集
                    </button>

                    <button class="delete-btn" onclick="deleteIncome(${item.id})">
                        削除
                    </button>

                </div>

            </div>
            `;
        });

}

// ====================
// 支出追加
// ====================

document
.getElementById("addExpenseBtn")
?.addEventListener("click", () => {

    const title =
        document.getElementById("expenseTitle").value;

    const amount =
        Number(
            document.getElementById("expenseAmount").value
        );

    const category =
        document.getElementById("expenseCategory").value;

    const memo =
        document.getElementById("expenseMemo").value;

    if (!title || !amount) return;

    appData.expenses.push({
        id: Date.now(),
        title,
        amount,
        category,
        memo
    });

    saveData();
    clearInputs(
        "expenseTitle",
        "expenseAmount",
        "expenseMemo"
    );
    renderExpenses();
    renderCategoryChart();
    updateHome();

});

// ====================
// 支出一覧
// ====================

function renderExpenses() {

    const list =
        document.getElementById("expenseList");

    if (!list) return;

    list.innerHTML = "";

    appData.expenses
        .slice()
        .reverse()
        .forEach(item => {

            list.innerHTML += `
            <div class="list-item">

                <div class="list-title">
                    ${item.title}
                </div>

                <div class="list-sub">
                    ${item.category}
                </div>

                <div class="list-sub">
                    ¥${item.amount.toLocaleString()}
                </div>

                <div class="list-sub">
                    ${item.memo || ""}
                </div>
                <div class="action-buttons">

                    <button class="edit-btn" onclick="editExpense(${item.id})">
                        編集
                    </button>

                    <button class="delete-btn" onclick="deleteExpense(${item.id})">
                        削除
                    </button>

                </div>
            </div>
            `;

        });

}

function deleteExpense(id){

    if(!confirm("削除しますか？")){
        return;
    }

    appData.expenses =
        appData.expenses.filter(
            item => item.id !== id
        );

    saveData();

    renderExpenses();
    renderCategoryChart();
    updateHome();

}

function editExpense(id){

    const item =
        appData.expenses.find(
            item => item.id === id
        );

    if(!item) return;

    const newTitle =
        prompt(
            "内容",
            item.title
        );

    if(newTitle === null) return;

    const newAmount =
        prompt(
            "金額",
            item.amount
        );

    if(newAmount === null) return;

    item.title = newTitle;
    item.amount = Number(newAmount);

    saveData();

    renderExpenses();
    renderCategoryChart();
    updateHome();

}

// ====================
// 父食費 入金
// ====================

document
.getElementById("fatherFoodIncomeBtn")
?.addEventListener("click", () => {

    const title =
        document.getElementById("fatherFoodTitle").value;

    const amount =
        Number(
            document.getElementById("fatherFoodAmount").value
        );

    if (!title || !amount) return;

    appData.fatherFood.balance += amount;

    appData.fatherFood.history.push({
        type: "income",
        title,
        amount
    });

    saveData();
    clearInputs(
        "fatherFoodTitle",
        "fatherFoodAmount"
    );
    renderFatherFood();

});

// ====================
// 父食費 使用
// ====================

document
.getElementById("fatherFoodExpenseBtn")
?.addEventListener("click", () => {

    const title =
        document.getElementById("fatherFoodTitle").value;

    const amount =
        Number(
            document.getElementById("fatherFoodAmount").value
        );

    if (!title || !amount) return;

    appData.fatherFood.balance -= amount;

    appData.fatherFood.history.push({
        type: "expense",
        title,
        amount
    });

    saveData();
    clearInputs(
        "fatherFoodTitle",
        "fatherFoodAmount"
    );
    renderFatherFood();

});

// ====================
// 父食費表示
// ====================

function renderFatherFood() {

    const balanceEl =
        document.getElementById("fatherFoodBalance");

    if (balanceEl) {

        balanceEl.textContent =
            "¥" +
            appData.fatherFood.balance.toLocaleString();

    }

    const list =
        document.getElementById("fatherFoodHistory");

    if (!list) return;

    list.innerHTML = "";

    appData.fatherFood.history
        .slice()
        .reverse()
        .forEach((item,index) => {

            list.innerHTML += `
            <div class="list-item">

                <div class="list-title">
                    ${item.title}
                </div>

                <div class="list-sub">
                    ${item.type === "income" ? "+" : "-"}
                    ¥${item.amount.toLocaleString()}
                </div>
                <div class="action-buttons">

                    <button class="edit-btn" onclick="editFatherFood(${index})">
                        編集
                    </button>

                    <button class="delete-btn" onclick="deleteFatherFood(${index})">
                        削除
                    </button>

                </div>
            </div>
            `;

        });

}

function deleteFatherFood(index){

    if(!confirm("削除しますか？")){
    return;
    }

    const item =
        appData.fatherFood.history
        .slice()
        .reverse()[index];

    if(!item) return;

    if(item.type === "income"){

        appData.fatherFood.balance -=
        item.amount;

    }else{

        appData.fatherFood.balance +=
        item.amount;

    }

    const realIndex =
        appData.fatherFood.history
        .indexOf(item);

    appData.fatherFood.history
    .splice(realIndex,1);

    saveData();

    renderFatherFood();

    updateHome();

}
function editFatherFood(index){

    const item =
        appData.fatherFood.history
        .slice()
        .reverse()[index];

    if(!item) return;

    const oldAmount = item.amount;

    const newTitle =
        prompt(
            "内容",
            item.title
        );

    if(newTitle === null) return;

    const newAmount =
        Number(
            prompt(
                "金額",
                item.amount
            )
        );

    if(!newAmount) return;

    item.title = newTitle;
    item.amount = newAmount;

    if(item.type === "income"){

        appData.fatherFood.balance =
            appData.fatherFood.balance
            - oldAmount
            + newAmount;

    }else{

        appData.fatherFood.balance =
            appData.fatherFood.balance
            + oldAmount
            - newAmount;

    }

    saveData();

    renderFatherFood();

    updateHome();

}

// ====================
// 固定費追加
// ====================

document
.getElementById("addFixedBtn")
?.addEventListener("click", () => {

    const name =
        document.getElementById("fixedName").value;

    const amount =
        Number(
            document.getElementById("fixedAmount").value
        );

    const day =
        Number(
            document.getElementById("fixedDay").value
        );

    if (!name || !amount || !day) return;

    appData.fixedBills.push({
        id: Date.now(),
        name,
        amount,
        day,
        paid: false
    });

    saveData();
    
    clearInputs(
        "fixedName",
        "fixedAmount",
        "fixedDay"
    );

    renderFixedBills();

    renderUpcomingBills();

    updateHome();

});

// ====================
// 固定費一覧
// ====================

function renderFixedBills() {

    const list =
        document.getElementById("fixedList");

    const totalEl =
        document.getElementById("fixedTotal");

    if (!list) return;

    list.innerHTML = "";

    let total = 0;

    appData.fixedBills
        .slice()
        .sort((a,b)=>a.day-b.day)
        .forEach(item => {

            if(!item.paid){
                total += Number(item.amount);
            }

            list.innerHTML += `
            <div class="list-item">

                <div class="list-title">
                    ${item.name}
                </div>

                <div class="list-sub">
                    支払日: ${item.day}日
                </div>

                <div class="list-sub">
                    ¥${item.amount.toLocaleString()}
                </div>

                <div class="list-sub">
                    ${item.paid ? "✅ 支払済" : "⏳ 未払い"}
                </div>
                <div class="action-buttons">
                    <button class="paid-btn" onclick="togglePaid(${item.id})">
                        ${item.paid ? "未払いに戻す" : "支払済にする"}
                    </button>

                    <button class="edit-btn" onclick="editFixed(${item.id})">
                        編集
                    </button>

                    <button class="delete-btn" onclick="deleteFixed(${item.id})">
                        削除
                    </button>
                </div>
            </div>
            `;

        });

    if(totalEl){

        totalEl.textContent =
            "¥" +
            total.toLocaleString();

    }

}

function deleteFixed(id){

    if(!confirm("削除しますか？")){
    return;
    }

    appData.fixedBills =
        appData.fixedBills.filter(
            item => item.id !== id
        );

    saveData();

    renderFixedBills();

    renderUpcomingBills();

    updateHome();

}

function editFixed(id){

    const item =
        appData.fixedBills.find(
            item => item.id === id
        );

    if(!item) return;

    const newName =
        prompt(
            "項目名",
            item.name
        );

    if(newName === null) return;

    const newAmount =
        prompt(
            "金額",
            item.amount
        );

    if(newAmount === null) return;

    const newDay =
        prompt(
            "支払日",
            item.day
        );

    if(newDay === null) return;

    item.name = newName;
    item.amount = Number(newAmount);
    item.day = Number(newDay);

    saveData();

    renderFixedBills();

    renderUpcomingBills();

    updateHome();

}
// ====================
// 支払済切替
// ====================

function togglePaid(id){

    const bill =
        appData.fixedBills.find(
            item => item.id === id
        );

    if(!bill) return;

    bill.paid = !bill.paid;

    saveData();

    renderFixedBills();
    
    renderUpcomingBills();
    
    updateHome();

}

// ====================
// 固定費合計取得
// ====================

function getUnpaidFixedTotal(){

    let total = 0;

    appData.fixedBills.forEach(item=>{

        if(!item.paid){

            total += Number(item.amount);

        }

    });

    return total;

}
// ====================
// 直近支払い予定
// ====================

function renderUpcomingBills() {

    const list =
        document.getElementById("upcomingBills");

    if (!list) return;

    list.innerHTML = "";

    const today = new Date().getDate();

    const upcoming = appData.fixedBills
        .filter(item =>
            !item.paid &&
            item.day >= today &&
            item.day <= today + 3
        )
        .sort((a,b)=>a.day-b.day);

    if(upcoming.length === 0){

        list.innerHTML =
        "<li>直近の支払い予定はありません</li>";

        return;
    }

    upcoming.forEach(item=>{

        list.innerHTML += `
        <li>
            ${item.name}
            (${item.day}日)
            ¥${item.amount.toLocaleString()}
        </li>
        `;

    });

}

function deleteIncome(id){

    if(!confirm("削除しますか？")){
        return;
    }

    appData.income =
        appData.income.filter(
            item => item.id !== id
        );

    saveData();

    renderIncome();

    updateHome();

}
function editIncome(id){

    const item =
        appData.income.find(
            item => item.id === id
        );

    if(!item) return;

    const newTitle =
        prompt(
            "内容を入力",
            item.title
        );

    if(newTitle === null) return;

    const newAmount =
        prompt(
            "金額を入力",
            item.amount
        );

    if(newAmount === null) return;

    item.title = newTitle;
    item.amount = Number(newAmount);

    saveData();

    renderIncome();

    updateHome();

}

// ====================
// 支出カテゴリ円グラフ
// ====================

function renderCategoryChart(){

    const canvas =
        document.getElementById("categoryChart");

    const message =
        document.getElementById("chartMessage");

    if(!canvas) return;

    const categoryTotals = {};

    appData.expenses.forEach(item=>{

        if(!categoryTotals[item.category]){
            categoryTotals[item.category] = 0;
        }

        categoryTotals[item.category] +=
            Number(item.amount);

    });

    const labels =
        Object.keys(categoryTotals);

    const data =
        Object.values(categoryTotals);

    if(labels.length === 0){

        canvas.style.display = "none";
        message.style.display = "block";

        return;
    }

    canvas.style.display = "block";
    message.style.display = "none";

    if(
        window.categoryChart &&
        typeof window.categoryChart.destroy === "function"
    ){
        window.categoryChart.destroy();
    }

    window.categoryChart =
        new Chart(canvas,{
            type:"pie",
            data:{
                labels,
                datasets:[{
                    data
                }]
            },
            options:{
                responsive:true,
                plugins:{
                    legend:{
                        labels:{
                            color:"white"
                        }
                    }
                }
            }
        });
}
// ====================
// 初回描画
// ====================

renderIncome();
renderExpenses();
renderFatherFood();
renderFixedBills();
renderUpcomingBills();
renderCategoryChart();
updateHome();