import { cn } from "@/lib/utils"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import Link from "next/link"

interface ForwardLinkProps {
    link:string
    text:string
}

const ForwardLink = ({link,text}:ForwardLinkProps)=>{
    return(
        <>
            <div className="px-4 py-1 rounded-[.3rem] w-fit h-fit shadow-[0_2px_4px_2px_rgba(0,0,0,0.15)] border-[0.8px]">
                <Link href={link}>
                    <p className="text-sm font-semibold">{text}</p>
                </Link>
            </div>    
        </>
    )
}
export default ForwardLink