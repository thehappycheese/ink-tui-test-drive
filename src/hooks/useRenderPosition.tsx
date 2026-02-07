import {type DOMElement} from "ink"
import { useRef, useState, useEffect, type Ref } from "react";

// Access the internal node

export type ComponentRect = {
    x:number
    y:number
    width:number
    height:number
}

export const useRenderPosition = ():[Ref<DOMElement>, ComponentRect] => {
    const ref = useRef<DOMElement>(null);
    const [position, setPosition] = useState<ComponentRect>({ x: 0, y: 0, width:0, height:0});

    useEffect(() => {
        if (ref.current && ref.current.yogaNode) {
            const node = ref.current.yogaNode;
            setPosition({
                x: node.getComputedLeft(),
                y: node.getComputedTop(),
                width: node.getComputedWidth(),
                height: node.getComputedHeight()
            });
        }
    }, [setPosition]);

    return [ref, position];
};
