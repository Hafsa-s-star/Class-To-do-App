 import supabase from "./supabase.js";

const authForm = document.getElementById("auth-form");
const authContainer = document.getElementById("auth-container");
const dashboard = document.getElementById("dashboard-container");

// Handle signup/login
authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const formTitle = document.getElementById("form-title").innerText;

    if (formTitle === "Sign Up") {
        const { user, error } = await supabase.auth.signUp({ email, password });
        if (error) {
            Swal.fire({
                icon: "error",
                title: "Sign Up Failed",
                text: error.message,
                confirmButtonColor: "#3CA33C"
            });
            return;
        }
        Swal.fire({
            icon: "success",
            title: "Sign Up Successful!",
            text: "Please login to continue.",
            confirmButtonColor: "#3CA33C"
        });
        toggleForm();
    } else {
        const { user, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            Swal.fire({
                icon: "error",
                title: "Login Failed",
                text: error.message,
                confirmButtonColor: "#3CA33C"
            });
            return;
        }
        Swal.fire({
            icon: "success",
            title: "Login Successful!",
            text: "Welcome to your dashboard.",
            timer: 1500,
            showConfirmButton: false
        });
        // Show dashboard
        authContainer.style.display = "none";
        dashboard.style.display = "block";
        loadTasks(); // call your function to load tasks
    }
});


// Toggle form between Sign Up / Login
function toggleForm() {
    const formTitle = document.getElementById("form-title");
    if (formTitle.innerText === "Sign Up") {
        formTitle.innerText = "Login";
        authForm.querySelector("button").innerText = "Login";
        document.querySelector(".toggle").innerText = "Don't have an account? Sign Up";
    } else {
        formTitle.innerText = "Sign Up";
        authForm.querySelector("button").innerText = "Sign Up";
        document.querySelector(".toggle").innerText = "Already have an account? Login";
    }
}

// Auto-login if session exists
supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
        authContainer.style.display = "none";
        dashboard.style.display = "block";
        loadTasks();
    }
});


var input = document.getElementById("Add");
var addBtn = document.getElementById("Add-Task");
var content = document.getElementById("Add-Content");

var editTask = null;

// ================= ADD TASK =================
addBtn.onclick = async function emptyAdd() {
    var task = input.value;

    if (task == "") {
        Swal.fire({
            icon: "warning",
            title: "Empty Field!",
            text: "Please enter a task before adding.",
            confirmButtonColor: "#3CA33C"
        });
        return;
    }

    // UPDATE MODE
    if (editTask != null) {
        const taskId = editTask.getAttribute("data-id");

        await supabase
            .from("tasks")
            .update({ text: task })
            .eq("id", taskId);

        editTask.querySelector("p").innerText = task;

        input.value = "";
        addBtn.innerText = "Add";
        editTask = null;
        return;
    }

    // INSERT INTO SUPABASE
    const { data, error } = await supabase
        .from("tasks")
        .insert([{ text: task, completed: false }])
        .select();

    if (error) {
        console.log(error);
        alert("Error saving task");
        return;
    }

    createTaskElement(data[0]);

    input.value = "";
};

// ================= CREATE TASK ELEMENT =================
function createTaskElement(task) {

    var taskDiv = document.createElement("div");
    taskDiv.className = "task-box";
    taskDiv.setAttribute("data-id", task.id);

    taskDiv.style.display = "flex";
    taskDiv.style.alignItems = "center";
    taskDiv.style.justifyContent = "space-between";
    taskDiv.style.background = "white";
    taskDiv.style.marginTop = "10px";
    taskDiv.style.padding = "8px 10px";
    taskDiv.style.borderRadius = "4px";
    taskDiv.style.boxShadow = "0 0 5px rgba(0,0,0,0.1)";

    // TEXT
    var p = document.createElement("p");
    p.innerText = task.text;
    p.style.margin = "0";
    p.style.flex = "1";
    p.style.textAlign = "left";
    p.style.color = "#333";

    if (task.completed) {
        p.style.textDecoration = "line-through";
    }

    // DONE
    var doneIcon = document.createElement("i");
    doneIcon.className = "bi bi-check-circle";
    doneIcon.style.color = "green";
    doneIcon.style.marginRight = "10px";
    doneIcon.style.cursor = "pointer";

    doneIcon.onclick = async function () {
        const isCompleted = p.style.textDecoration == "line-through";

        await supabase
            .from("tasks")
            .update({ completed: !isCompleted })
            .eq("id", task.id);

        p.style.textDecoration = isCompleted ? "none" : "line-through";
        doneIcon.style.color = isCompleted ? "green" : "gray";
    };

    // EDIT
    var editIcon = document.createElement("i");
    editIcon.className = "bi bi-pencil-square";
    editIcon.style.color = "blue";
    editIcon.style.marginRight = "10px";
    editIcon.style.cursor = "pointer";

    editIcon.onclick = function () {
        input.value = p.innerText;
        addBtn.innerText = "Update";
        editTask = taskDiv;
    };

    // DELETE
    var deleteIcon = document.createElement("i");
    deleteIcon.className = "bi bi-trash3";
    deleteIcon.style.color = "red";
    deleteIcon.style.cursor = "pointer";

    deleteIcon.onclick = async function () {
        const taskId = taskDiv.getAttribute("data-id");

        await supabase
            .from("tasks")
            .delete()
            .eq("id", taskId);

        content.removeChild(taskDiv);
    };

    taskDiv.appendChild(p);
    taskDiv.appendChild(doneIcon);
    taskDiv.appendChild(editIcon);
    taskDiv.appendChild(deleteIcon);

    content.appendChild(taskDiv);
}

// ================= LOAD TASKS ON START =================
window.onload = async function loadTasks() {
    const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.log(error);
        return;
    }

    data.forEach(task => {
        createTaskElement(task);
    });
};
