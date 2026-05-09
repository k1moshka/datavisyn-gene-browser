import React, { Suspense } from "react";

export type PromiseProps<T> = {
  promise: Promise<T>;
}
export type AsyncComponentProps<T extends object, TPromiseResult> = T & PromiseProps<TPromiseResult>;

export default function AsyncComponent<T extends object, TPromiseResult>(
  Component: React.FC<AsyncComponentProps<T, TPromiseResult>>,
  config: {
    promise: Promise<TPromiseResult>;
  },
) {
  const output = function (props: Omit<T, 'promise'>) {
    const componentProps: AsyncComponentProps<T, TPromiseResult> = {
      ...props,
      promise: config.promise,
    } as AsyncComponentProps<T, TPromiseResult>;
    return (
      <Suspense>
        <Component {...componentProps} />
      </Suspense>
    );
  };
  output.displayName = `Async${Component.name}`;
  return output;
}
