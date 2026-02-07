import { useState } from 'react';
import { Box, Text } from 'ink';

import { useMouseInput } from "../hooks/MouseProvider";
import { useRenderPosition } from "../hooks/useRenderPosition";
import { close_border_style } from "./close_border_style";




export type ButtonProps = {
    children: string,
    onClick?: () => void
}


export const Button = (props: ButtonProps) => {
    const [ref, pos] = useRenderPosition();
    const [isHovering, setIsHovering] = useState(false);

    useMouseInput(({ x, y, action }) => {
        const inBounds = (
            x >= pos.x + 1
            && x < pos.x + pos.width - 1
            && y >= pos.y + 1
            && y < pos.y + pos.height - 1
        );
        setIsHovering(inBounds);
        if (action === 'mouseDown' && inBounds) {
            props.onClick?.();
        }
    });

    return <Box
        ref={ref}
        borderStyle={close_border_style}
        backgroundColor={isHovering ? "grey" : ""}
        paddingLeft={3}
        paddingRight={3}
        paddingTop={1}
        paddingBottom={1}
    >
        <Text color={isHovering ? "greenBright" : "auto"}>{props.children}</Text>
    </Box>
}