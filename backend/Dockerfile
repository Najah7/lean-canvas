# Built on the platform of the machine and cross compiled, which is much faster than emulating the target.
FROM --platform=$BUILDPLATFORM golang:1.27.5 AS build

WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download

COPY . .
ARG TARGETOS TARGETARCH
# Without cgo the binary needs no C library, which the runtime image does not have.
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

# No shell or package manager, but the CA certificates that the TLS connection to the database needs.
FROM gcr.io/distroless/static-debian13:nonroot

COPY --from=build /out/api /api
EXPOSE 8080
ENTRYPOINT ["/api"]
