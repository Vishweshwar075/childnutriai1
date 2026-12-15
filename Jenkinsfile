
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build and Deploy') {
            steps {
                withCredentials([
                    file(
                        credentialsId: 'childnutri-env',
                        variable: 'CHILDNUTRI_ENV_FILE'
                    )
                ]) {
                    sh '''
                        set -eu

                        cp "$CHILDNUTRI_ENV_FILE" .env

                        docker compose -p childnutriai config --quiet

                        docker compose -p childnutriai \
                            up -d --build --no-deps backend
                    '''
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    docker compose -p childnutriai ps backend
                '''
            }
        }
    }

    post {
        always {
            sh 'rm -f .env'
        }
    }
}

