const cl =console.log;

const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const POST_URL = `${BASE_URL}/posts.json`


const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const spinner = document.getElementById('spinner');
const postContainer = document.getElementById('postContainer');


let Postarr = [];

function snackbar(msg,icon){
     Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


async function makeApiCall(method_name,api_url,body=null){
    try{
        spinner.classList.remove('d-none')
        const options ={
            method: method_name,
            body: body?JSON.stringify(body):null,
            // body: body,
            headers:{
                'content-type':'application/json',
                Auth:'TOKEN LS'
            }
        }
        // if(body){
        //     options.body = JSON.stringify(body)
        // }

        let res = await fetch(api_url,options)
        if(res.ok){
            return await res.json()
            // cl(res)
        }
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

function CreatePosts(arr){
    let result = ''
    arr.forEach(post => {
        result+=`
        <div class="col-md-4 mb-3" id='${post.id}'>
                    <div class="card h-100">
                        <div class="card-header">
                            <h3>${post.title}</h3>
                        </div>

                        <div class="card-body">
                            <p>${post.body}</p>
                        </div>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick='onEdit(this)' class="btn btn-primary btn-sm">Edit</button>
                            <button onclick='onDelete(this)' class="btn btn-danger btn-sm">Delete</button>
                        </div>
                    </div>
                </div>
        `
    });
    postContainer.innerHTML = result;
}


async function fatchPosts(){
    try{
        let res = await makeApiCall('GET',POST_URL,null)
        for (const key in res) {
           res[key].id = key
            Postarr.unshift(res[key])
            CreatePosts(Postarr)
        }
    }
    catch(err){
        snackbar(err,'error')
    }
}
fatchPosts();


async function onpostSubmit(eve){
    eve.preventDefault();

    try{
        let NEW_OBJ = {
            title : titleControl.value,
            body : bodyControl.value,
            userId : userIdControl.value
        }
        // cl(NEW_OBJ);

        let res = await makeApiCall('Post',POST_URL,NEW_OBJ)
        
        NEW_OBJ.id = res.name
        postForm.reset()
        singlePostCreate(NEW_OBJ);
    }catch(err){
        snackbar(err,'error')
    }
}

function singlePostCreate(obj){
    let col = document.createElement('div')
    col.className = "col-md-4 mb-3"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
        <div class="card-header">
            <h3>${obj.title}</h3>
        </div>

        <div class="card-body">
            <p>${obj.body}</p>
        </div>

        <div class="card-footer d-flex justify-content-between">
            <button onclick='onEdit(this)' class="btn btn-primary btn-sm">Edit</button>
            <button onclick='onDelete(this)' class="btn btn-danger btn-sm">Delete</button>
        </div>
    </div>
    `
    postContainer.prepend(col);
};


async function onEdit(eve){
    try{
        let Edit_Id = eve.closest('.col-md-4').id
        localStorage.setItem('Edit_Id',Edit_Id)

        let Edit_Url = `${BASE_URL}/posts/${Edit_Id}.json`

        let res = await makeApiCall('GET',Edit_Url,null)
        
        titleControl.value = res.title;
        bodyControl.value = res.body;
        userIdControl.value = res.userId;

        postForm.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })

        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
    }catch(err){
        snackbar(err,'error')
    }
}

async function onPostUpdate(){
    try{
        let Upadte_Id = localStorage.getItem('Edit_Id')

        let update_url = `${BASE_URL}/posts/${Upadte_Id}.json`

        let update_obj = {
            title : titleControl.value,
            body : bodyControl.value,
            userId : userIdControl.value,
            id: Upadte_Id
        }

        let res = await makeApiCall("PATCH",update_url,update_obj)
        
        let col = document.getElementById(Upadte_Id)
        col.querySelector('.card-header h3').innerHTML = update_obj.title;
        col.querySelector('.card-body p').innerHTML = update_obj.body;
        
        postForm.reset();

        col.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        addBtn.classList.remove('d-none');
        updateBtn.classList.add('d-none');
    }
    catch(err){

    }
}


async function onDelete(eve){
    try{
    let getConfirm = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    })
    if(getConfirm.isConfirmed){
        let delete_id = eve.closest('.col-md-4').id;
        
        let delete_url = `${BASE_URL}/posts/${delete_id}.json`

        let res = await makeApiCall('DELETE',delete_url)
        
        eve.closest('.col-md-4').remove();

        snackbar('Post Deleted Successfully','success');
    }
    }
    catch(err){
        snackbar(err,'error')
    }
}




postForm.addEventListener('submit', onpostSubmit);
updateBtn.addEventListener('click', onPostUpdate);