import React, { memo } from 'react';
import { TextInputProps } from '../TextInput';
import Input from '../TextInput';
import { SearchIcon } from '@assets/icons';
import { useTheme } from '@theme';

const SearchInput: React.FC<TextInputProps> = (props) => {
  const { theme } = useTheme();

  return (
    <Input
      leftIcon={<SearchIcon size={18} color={theme.colors.gray500} />}
      {...props}
      multiline={false}
      numberOfLines={1}
      containerStyle={[
        {
          borderRadius: 30,
          backgroundColor: theme.colors.white,
          borderColor: theme.colors.gray200,
          height: 46,
        },
        props.containerStyle,
      ]}
      inputStyle={[
        {
          fontSize: 13,
          fontFamily: 'Poppins-Regular',
          paddingVertical: 0,
        },
        props.inputStyle,
      ]}
    />
  );
};

export default memo(SearchInput);
