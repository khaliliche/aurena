'use client'
import {createContext,useContext,useEffect,useState} from 'react'
import {PRODUCTS,PACKS} from './products'
const Context=createContext({products:PRODUCTS,packs:PACKS,ready:false})
export function CatalogProvider({children}){const [data,setData]=useState({products:PRODUCTS,packs:PACKS,ready:false});useEffect(()=>{let live=true;fetch('/api/catalog',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{if(live&&Array.isArray(x.products)&&Array.isArray(x.packs))setData({...x,ready:true})}).catch(()=>{});return()=>{live=false}},[]);return <Context.Provider value={data}>{children}</Context.Provider>}
export function useCatalog(){return useContext(Context)}
