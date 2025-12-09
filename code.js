var Promise = class{

  constructor(callback){
    this.state = "pending"
    this.value = undefined
    this.reason = undefined
    this.handlers = []
    const resolve = (value) => {
      this.value = value
      this.state = "fulfilled"
      this._runHandlers()
      }
    const reject = (reason) => {
      this.reason = reason
      this.state = "rejected"
      this._runHandlers()
      }

    try{
      callback(resolve,reject)
      }
    catch(e){
      reject(e)
      }
    }
  _runHandlers(){
    if(this.state === "pending")return;
    setTimeout(() => {
      for(const {onFulfilled,onRejected} of this.handlers){
        if(this.state === "fulfilled" && onFulfilled){
          onFulfilled(this.value)
          continue;
          }
        if(this.state === "rejected" && onRejected){
          onRejected(this.reason)
          continue;
          }
        }
      this.handlers = []
      },0)
    }

  then(onFulfilled,onRejected){
    return new Promise((resolve,reject) => {
      const handler = {
        onFulfilled:onFulfilled ? (value) => {
          try{
            const result = onFulfilled(value)
            this._handleResolution(result,resolve,reject)
          }catch(error){
            reject(error)
          }}:resolve,
        onRejected:onRejected ? (reason) => {
          try{
            const result = onRejected(reason)
            this._handleResolution(result,resolve,reject)
          }catch(error){
            reject(error)
          }}:reject
        }
      this.handlers.push(handler)
      if(this.state !== 'pending')this._runHandlers();
      })
    }
  
  catch(onRejected){
    return this.then(null,onRejected)
    }

  _handleResolution(result,resolve,reject){
    if(this === result)throw TypeError("do not return this in then/catch")
    if(result instanceof Promise){
      result.then(resolve,reject)
      }
    else{
      resolve(result)
      }
    }
  }


let timeoutQueue = []

let runningGenes = []

var setTimeout = (func,time,...args) => {
  const funcRunTime = api.now() + time
  add: {
    for(let i = 0;i<timeoutQueue.length;i++){
      const {runTime} = timeoutQueue[i]
      if(funcRunTime <= runTime){
        timeoutQueue.splice(i,0,{runTime:funcRunTime,func,interval:null,args})
        break add;
        }
      }
    timeoutQueue.push({runTime:funcRunTime,func,interval:null,args})
    }
  }

var setInterval = (func,interval,...args) => {
  const funcRunTime = api.now() + interval
  add: {
    for(let i = 0;i<timeoutQueue.length;i++){
      const {runTime} = timeoutQueue[i]
      if(funcRunTime <= runTime){
        timeoutQueue.splice(i,0,{runTime:funcRunTime,func,interval,args})
        break add;
        }
      }
    timeoutQueue.push({runTime:funcRunTime,func,interval,args})
    }
  }

tick = () => {
  const now = api.now()
  while(true){
    if(timeoutQueue.length === 0)break;
    if(timeoutQueue[0].runTime > now)break;
    const {runTime,func,interval,args} = timeoutQueue[0]
    timeoutQueue.shift()
    if(interval != null){
      setInterval(func,interval,...args)
      }
    try{ 
      func(...args)
      }
    catch(e){
      Logger.error("run async function",e)
      }
    }
  runningGenes.filter(gene => {
    try{
      return !gene.next().done
      }
    catch(e){
      Logger.error("run generator in tick",e)
      return false
      }
    }) 
  }

