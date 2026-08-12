/**
* AUTO GENERATED FILE — DO NOT EDIT
*/
import React from 'react';
import { SvgProps } from 'react-native-svg';



export interface ISVGProps extends SvgProps {
  size?: number;
}

const resolveSize = (props: ISVGProps) => {
  const { size, width, height, ...rest } = props;
  return {
    width: width ?? size ?? 24,
    height: height ?? size ?? 24,
    ...rest,
  };
};




