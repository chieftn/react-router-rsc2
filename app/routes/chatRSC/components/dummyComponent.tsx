import { DummyComponentClient  } from "./dummyComponentClient";
async function fakeServerDelay(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
  return [{ message: `Resolved on the server after ${ms}ms ${performance.now()}` }];
}

export async function DummyComponent() {
    // const data = await fakeServerDelay(15000); // force suspension
    return (
        <DummyComponentClient message={'hello'}/>
    );
}