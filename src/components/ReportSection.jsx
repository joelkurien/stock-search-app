import { useState } from "react";
import { ChevronDown, ChevronRight} from "lucide-react";

const Section = ({title, children, defaultOpen=true}) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div>
            <div onClick={() => setIsOpen(!isOpen)}>
                <h2>{title}</h2>
                {isOpen? <ChevronDown />: <ChevronRight />}
            </div>
            {isOpen && (
                <div>
                    {children}
                </div>
            )}
        </div>
    );
};
export default Section;