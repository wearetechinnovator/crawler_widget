import React from 'react'

// Payload like this;
export const DynamicInfoTable = ({ payload }) => {
    return (
        <div className='w-full shadow rounded bg-white p-1.5'>
            <table className='w-full text-xs'>
                <tbody>
                    {
                        Object.keys(payload)?.map((k, _) => {
                            return (
                                <tr key={_} className='border border-blue-100'>
                                    <td className='p-1 w-[30%] border-r border-blue-100 font-semibold capitalize'>
                                        {k}
                                    </td>
                                    <td className='w-[70%] pl-2'>
                                        {payload[k]}
                                    </td>
                                </tr>
                            )
                        })
                    }
                </tbody>
            </table>
        </div>
    )
}

export default DynamicInfoTable;
