import {useParams,useNavigate} from 'react-router-dom';
import {useStore} from '../services/store';
import {Empty,ItemModal} from '../components/ui';

/** Shareable deep link: /#/item/:id */
export default function ItemDetail(){
  const {id}=useParams(),nv=useNavigate(),s=useStore(),item=s.db.items.find(i=>i.id===id);
  if(!item)return <Empty icon="🔎" title="Item not found" text="It may have been removed or already reused." to="/marketplace" cta="Browse marketplace"/>;
  return <ItemModal item={item} onClose={()=>nv('/marketplace')}/>;
}
