import {Component} from 'react';

/** Prevents a render error from blanking the whole app. */
export default class ErrorBoundary extends Component{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(err){console.error('WasteWise error:',err)}
  render(){
    if(!this.state.failed)return this.props.children;
    return <div role="alert" className="grid min-h-screen place-items-center bg-cream p-6 text-center"><div><div className="text-5xl">🌱</div><h1 className="mt-2 text-2xl font-bold">Something went wrong</h1><p className="my-3">Please reload the page. Your data is safe in this browser.</p><button className="btn-d" onClick={()=>location.reload()}>Reload</button></div></div>;
  }
}
