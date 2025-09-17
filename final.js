let currentSlide = 0;
let slides = document.querySelectorAll('.slide');
let quizQuestions = [];
let quizIndex = 0;
let userQuizAnswers = [];
let roadmapSteps = [];

// Slide Navigation
function showSlide(index){ slides.forEach(s=>s.classList.remove('active')); slides[index].classList.add('active'); currentSlide=index; }
function nextSlide(){ if(currentSlide<slides.length-1) showSlide(currentSlide+1); }
function prevSlide(){ if(currentSlide>0) showSlide(currentSlide-1); }

// Login / Signup
document.getElementById('signupBtn').addEventListener('click', ()=>{
    let name=document.getElementById('name').value.trim();
    let mobile=document.getElementById('mobile').value.trim();
    let password=document.getElementById('password').value.trim();
    let msg=document.getElementById('authMsg');
    if(!name||!mobile||!password){ msg.innerText='Fill all fields'; return;}
    if(!/^\d{10}$/.test(mobile)){ msg.innerText='Enter valid 10-digit mobile'; return; }
    if(password.length<4){ msg.innerText='Password must be min 4 chars'; return; }
    if(localStorage.getItem('user_'+mobile)){ msg.innerText='User exists, login'; return;}
    localStorage.setItem('user_'+mobile, JSON.stringify({name,mobile,password}));
    msg.innerText='Signup successful, now login';
});
document.getElementById('loginBtn').addEventListener('click', ()=>{
    let mobile=document.getElementById('mobile').value.trim();
    let password=document.getElementById('password').value.trim();
    let msg=document.getElementById('authMsg');
    let userData=localStorage.getItem('user_'+mobile);
    if(!userData){ msg.innerText='No account found'; return;}
    let user=JSON.parse(userData);
    if(user.password===password){ msg.innerText='Login successful'; showSlide(1);}
    else msg.innerText='Incorrect password';
});

// Marks Upload
function showMarksFields(){
    let level=document.getElementById('level').value;
    let container=document.getElementById('marksFields'); container.innerHTML='';
    if(level==='10th') container.innerHTML=`<input type='file' accept='.pdf,.jpg,.png'><input type='number' id='marks10' placeholder='10th % marks'>`;
    else if(level==='12th') container.innerHTML=`<input type='file' accept='.pdf,.jpg,.png'><input type='file' accept='.pdf,.jpg,.png'>
    <input type='number' id='marks10' placeholder='10th % marks'><input type='number' id='marks12' placeholder='12th % marks'>
    <select id='stream'><option value='science'>Science</option><option value='commerce'>Commerce</option><option value='arts'>Arts</option></select>`;
    else if(level==='college') container.innerHTML=`<input type='file' accept='.pdf,.jpg,.png'><input type='number' id='marksC' placeholder='CGPA/%'>
    <input type='text' id='course' placeholder='Course'><input type='text' id='branch' placeholder='Branch'>
    <select id='year'><option value='1'>1st Year</option><option value='2'>2nd Year</option><option value='3'>3rd Year</option><option value='4'>4th Year</option></select>
    <select id='sector'><option value='both'>Both Govt & Private</option><option value='government'>Government</option><option value='private'>Private</option></select>`;
}

// Quiz
function startQuiz(){
    quizQuestions=generateQuiz(); quizIndex=0; userQuizAnswers=[];
    showQuizQuestion(); showSlide(3);
}
function generateQuiz(){
    let level=document.getElementById('level').value;
    let marks10=parseInt(document.getElementById('marks10')?.value)||0;
    let marks12=parseInt(document.getElementById('marks12')?.value)||0;
    let interest=document.getElementById('interest').value||'tech';
    let numQuestions=Math.floor(Math.random()*6)+10; //10-15
    let difficulty=(level==='10th' && marks10>=85)||(level==='12th' && marks12>=85)?'hard':(level==='10th' && marks10>=70)||(level==='12th' && marks12>=70)?'medium':'easy';
    const questionBank={
        tech:{
            easy:[{q:"HTML full form?",options:["Hyper Text Markup Language","High Text Machine","Home Text Markup","Hyperlinks Text Markup"],answer:"Hyper Text Markup Language"},
                  {q:"Heading tag?",options:["<h1>","<p>","<head>","<div>"],answer:"<h1>"}],
            medium:[{q:"Loop tag in JS?",options:["if","for","switch","break"],answer:"for"}],
            hard:[{q:"Big O of binary search?",options:["O(n)","O(log n)","O(n^2)","O(1)"],answer:"O(log n")}]
        },
        medicine:{
            easy:[{q:"Universal donor blood group?",options:["A","B","AB","O"],answer:"O"}],
            medium:[{q:"Vitamin for vision?",options:["A","B","C","D"],answer:"A"}],
            hard:[{q:"Main function of nephron?",options:["Filter blood","Digest food","Produce hormones","Transport oxygen"],answer:"Filter blood"}]
        },
        business:{
            easy:[{q:"Financial statement shows?",options:["Assets & Liabilities","Employee","Stock","Marketing"],answer:"Assets & Liabilities"}],
            medium:[{q:"ROI means?",options:["Return on Investment","Rate of Interest","Revenue on Income","Return on Insurance"],answer:"Return on Investment"}],
            hard:[{q:"Break-even point formula?",options:["Fixed/Variable","Fixed/(Price-Variable)","Variable/Fixed","Price*Variable"],answer:"Fixed/(Price-Variable)"}]
        }
    };
    let pool=[...questionBank[interest][difficulty]];
    let questions=[]; while(questions.length<numQuestions && pool.length>0){
        let idx=Math.floor(Math.random()*pool.length); questions.push(pool[idx]); pool.splice(idx,1);
    }
    return questions;
}
function showQuizQuestion(){
    let q=quizQuestions[quizIndex]; let container=document.getElementById('quizBox');
    container.innerHTML=`<h3>Q${quizIndex+1}: ${q.q}</h3>`+q.options.map(opt=>`<input type='radio' name='q${quizIndex}' value='${opt}'> ${opt}<br>`).join('')+
        `<div class='navButtons'>${quizIndex>0?`<button onclick='prevQuiz()'>Prev</button>`:''}${quizIndex<quizQuestions.length-1?`<button onclick='nextQuiz()'>Next</button>`:`<button onclick='finishQuiz()'>Finish</button>`}</div>`;
}
function saveAnswer(){ let selected=document.querySelector('input[name="q'+quizIndex+'"]:checked')?.value; if(selected) userQuizAnswers[quizIndex]=selected; }
function nextQuiz(){ saveAnswer(); quizIndex++; showQuizQuestion(); }
function prevQuiz(){ saveAnswer(); quizIndex--; showQuizQuestion(); }
function finishQuiz(){ saveAnswer(); generateSuggestion(); showSlide(4); }

// Suggestion & Roadmap with deep conditions
function generateSuggestion(){
    let suggestionBox=document.getElementById('suggestionBox'); suggestionBox.innerHTML='';
    let level=document.getElementById('level').value;
    let interest=document.getElementById('interest').value;
    let marks10=parseInt(document.getElementById('marks10')?.value)||0;
    let marks12=parseInt(document.getElementById('marks12')?.value)||0;
    let sector=document.getElementById('sector')?.value||'both';
    let suggestion='', skills=[], syllabus=[], platform=[];

    // Deep condition logic
    if(level==='10th'){
        if(marks10>=85){ suggestion=`Stream: ${interest==='tech'?'Science':interest==='business'?'Commerce':'Arts'}`; skills=['Math','Science','Communication'];}
        else if(marks10>=70){ suggestion=`Stream based on interest`; skills=['Basic Concepts','Soft Skills'];}
        else { suggestion='Arts / Vocational Courses'; skills=['Communication','Practical Skills'];}
    }
    else if(level==='12th'){
        let stream=document.getElementById('stream').value;
        if(marks12>=85){
            if(interest==='tech' && stream==='science') suggestion='B.Tech / Engineering';
            else if(interest==='medicine' && stream==='science') suggestion='MBBS / BDS';
            else if(interest==='business' && stream==='commerce') suggestion='BBA / B.Com';
            else suggestion='BA / Creative Arts';
            skills=['Core Subjects','Problem Solving','Soft Skills'];
        } else if(marks12>=70){ suggestion='Course based on interest with coaching'; skills=['Basic Concepts','Soft Skills'];}
        else { suggestion='Vocational / Diploma'; skills=['Practical Skills','Communication'];}
    }
    else if(level==='college'){
        let course=document.getElementById('course').value;
        let branch=document.getElementById('branch')?.value||'';
        let year=document.getElementById('year').value;
        suggestion=`Skills for ${course} ${branch} (${year} year)`;
        if(course.toLowerCase().includes('tech')) skills=['Programming','AI','Problem Solving'];
        else if(course.toLowerCase().includes('medical')) skills=['Clinical Knowledge','Research','Communication'];
        else if(course.toLowerCase().includes('business')) skills=['Management','Marketing','Accounting'];
        else skills=['Soft Skills','Critical Thinking','Communication'];
        if(sector==='government') suggestion+=' – Govt Jobs focus';
        else if(sector==='private') suggestion+=' – Private Jobs focus';
    }

    syllabus=['Main syllabus topics','Extra practice','Project work'];
    platform=['Khan Academy','Coursera','Udemy','LinkedIn Learning'];

    suggestionBox.innerHTML=`<p>${suggestion}</p><p><b>Skills:</b> ${skills.join(', ')}</p><p><b>Syllabus:</b> ${syllabus.join(', ')}</p><p><b>Platforms:</b> ${platform.join(', ')}</p>`;

    roadmapSteps=skills.map((s,i)=>({step:`Step ${i+1}: Focus on ${s}`,skills:[s],syllabus:syllabus,platform:platform}));
    showRoadmapStep(0);
}

let currentStep=0;
function showRoadmapStep(index){
    currentStep=index;
    let container=document.getElementById('roadmapBox'); let r=roadmapSteps[index];
    container.innerHTML=`<h3>${r.step}</h3>
    <p><b>Skills:</b> ${r.skills.join(', ')}</p>
    <p><b>Syllabus:</b> ${r.syllabus.join(', ')}</p>
    <p><b>Platforms:</b> ${r.platform.join(', ')}</p>
    <div class='navButtons'>${index>0?`<button onclick='showRoadmapStep(${index-1})'>Prev</button>`:''}${index<roadmapSteps.length-1?`<button onclick='showRoadmapStep(${index+1})'>Next</button>`:''}</div>`;
}
