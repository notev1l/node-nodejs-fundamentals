import { Worker } from 'worker_threads'
import path from 'path'
import fsPromises from 'fs/promises'
import os from 'os'

const main = async () => {
  let sortedArrays = []

  const array = JSON.parse((await fsPromises.readFile('data.json')).toString())
  const threads = os.cpus().length
  const chunkSize = Math.ceil(array.length / threads)

  for (let i = 0; i < threads; i++) {
    sortedArrays.push(
      createWorker(array.slice(i * chunkSize, chunkSize * (i + 1))),
    )
  }

  async function createWorker(data) {
    return new Promise((resolve, reject) => {
      const worker = new Worker(path.join(import.meta.dirname, 'worker.js'))
      worker.postMessage(data)

      worker.on('message', (data) => {
        resolve(data)
      })

      worker.on('error', reject)
    })
  }

  const mergedArrays = await Promise.all(sortedArrays)

  let pointers = new Array(mergedArrays.length).fill(0)
  let finalArray = []

  while (true) {
    let minValue = Infinity
    let minIndex = -1

    for (const [i, arr] of mergedArrays.entries()) {
      if (pointers[i] < arr.length) {
        if (arr[pointers[i]] < minValue) {
          minValue = arr[pointers[i]]
          minIndex = i
        }
      }
    }

    if (minIndex === -1) break

    finalArray.push(minValue)
    pointers[minIndex]++
  }

  console.log(finalArray)
}

await main()
