


    /*let age=60;

if (age<=18){
    console.log("You are a junior");
}else if(age>=19 && age<=40){
    console.log("You are an adult");
}else if(age>40){
    console.log("You are a senior");
}

let a=3;
let b=5;
let c=a+b;
let d=a*b;
let e=a/b;
console.log("a= ",a);
console.log("b= ",b);
console.log("a+b= ",c,"a*b= ",d,"a/b= ",e);

let x=4;
let y=5;
console.log("x!=y is",x!=y);
console.log("4!=5 ",x!=y);

let color;
if(mode==="dark"){
    color="black";
}
console.log("The color is ",color);*/

//loops
//for loop
//for(let count=1;count<=100;count++){
   // console.log("apna college");
//}
//calsulate sum of n numbers
/*let sum=0;
let n=100;
for(let i=1;i<=n;i++){
    sum=sum+i;}
    console.log("sum",sum);*/

    //while loop
   /* let i=1;
    while(i<=5){
        console.log("apna college");
        i++;
    }*/

    //do while loop
    /*let i=1;
    do{
        console.log("i= ",i);
        i++;
    }while(i<=5);*/

    //for of loop
    /*let str="apna college";
    let size=str.length;
    for(let i of str){
        console.log("apna college");
        size++;

    }console.log("size= ",size);
*/

//for in loop

/*let student={
    name:"sakshi",
    age:21,
    cgpa:8.5, 
}
for(let key in student){
    console.log("key= ",key ,"value= ",student[key]);
}*/

//print all numbers from 0 to 100
/*let i=0;
let n=100;
for(let i=0;i;i++){
    console.log("i= ",i);
}*/
/*for(let num=0;num<=100;num++;){
    if(num%2==0){
        console.log("num= ",num);
    }
}*/

/*for(num=0;num<=100;num++){
    if(num%2!==0){
        console.log("num= ",num);
    }
}*/


/*let gameNum=25;
let userNum=prompt("Guess the gameNum");
while(userNum!=gameNum);{
    userNum=prompt("Wrong guess! Try again");
}
console.log("Congratulations! You guessed the number!"); */

/*let gameNum = 25;
let userNum = Number(prompt("Guess the gameNum"));

while (userNum !== gameNum) {
    userNum = Number(prompt("Wrong guess! Try again"));
}

console.log("Congratulations! You guessed the number!");*/

/*let str="Sakshi";
let size=str.length;
console.log("Size of the string is: ", size);
console.log("String in uppercase:",str.toUpperCase());
console.log("String  in lowercase:",str.toLowerCase())
console.log(str[0],str[1]);*/

/*let cities=["Delhi","Mumbai","Pune","Hydrabad"];
for(let city of cities){
    console.log("city= ",city);
}
console.log("cities= ",cities.toUpperCase());*/

/*let foodItems=["pizza","Burger","Pasta","Frise"];
foodItems.push("samosa");

console.log("foodItems= ",foodItems);*/

/*function sum(x,y){
    console.log(x+y);
}

sum(5,10);
*/

let marks=[99,86,85,92,97];
let toppers=marks.filter((val) => {
    return val > 90;
});
console.log("Topper's marks: ", toppers);